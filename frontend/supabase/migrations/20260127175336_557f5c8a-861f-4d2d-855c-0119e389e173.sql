-- Create enum for member levels
CREATE TYPE public.member_level AS ENUM ('bronze', 'silver', 'gold', 'platinum');

-- Create enum for transaction types
CREATE TYPE public.point_transaction_type AS ENUM ('checkin', 'borrow', 'return_ontime', 'donate', 'referral', 'membership_bonus', 'badge_reward', 'admin_adjustment');

-- Create enum for loan status
CREATE TYPE public.loan_status AS ENUM ('borrowed', 'returned', 'overdue');

-- =============================================
-- TABLE: badges (reference table for badge definitions)
-- =============================================
CREATE TABLE public.badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  icon TEXT NOT NULL DEFAULT 'award',
  requirement_type TEXT NOT NULL,
  requirement_value INTEGER NOT NULL DEFAULT 1,
  points_reward INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;

-- Public read for badges
CREATE POLICY "Anyone can view badges"
ON public.badges FOR SELECT
USING (true);

-- Admin can manage badges
CREATE POLICY "Admins can manage badges"
ON public.badges FOR ALL
USING (is_admin())
WITH CHECK (is_admin());

-- =============================================
-- TABLE: member_points (stores member point balances)
-- =============================================
CREATE TABLE public.member_points (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE UNIQUE,
  total_points INTEGER NOT NULL DEFAULT 0,
  current_points INTEGER NOT NULL DEFAULT 0,
  level member_level NOT NULL DEFAULT 'bronze',
  streak_days INTEGER NOT NULL DEFAULT 0,
  last_checkin_date DATE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.member_points ENABLE ROW LEVEL SECURITY;

-- Members can view their own points
CREATE POLICY "Members can view own points"
ON public.member_points FOR SELECT
USING (
  member_id IN (SELECT id FROM public.members WHERE user_id = auth.uid())
  OR is_admin()
  OR has_role(auth.uid(), 'operator')
);

-- Admin/operator can update points
CREATE POLICY "Admins can manage points"
ON public.member_points FOR ALL
USING (is_admin() OR has_role(auth.uid(), 'operator'))
WITH CHECK (is_admin() OR has_role(auth.uid(), 'operator'));

-- Trigger for updated_at
CREATE TRIGGER update_member_points_updated_at
BEFORE UPDATE ON public.member_points
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- TABLE: point_transactions (log all point changes)
-- =============================================
CREATE TABLE public.point_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  points INTEGER NOT NULL,
  transaction_type point_transaction_type NOT NULL,
  description TEXT,
  reference_id UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.point_transactions ENABLE ROW LEVEL SECURITY;

-- Members can view their own transactions
CREATE POLICY "Members can view own transactions"
ON public.point_transactions FOR SELECT
USING (
  member_id IN (SELECT id FROM public.members WHERE user_id = auth.uid())
  OR is_admin()
  OR has_role(auth.uid(), 'operator')
);

-- Only system/admin can insert transactions
CREATE POLICY "Admins can manage transactions"
ON public.point_transactions FOR ALL
USING (is_admin() OR has_role(auth.uid(), 'operator'))
WITH CHECK (is_admin() OR has_role(auth.uid(), 'operator'));

-- =============================================
-- TABLE: member_badges (badges earned by members)
-- =============================================
CREATE TABLE public.member_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  badge_code TEXT NOT NULL REFERENCES public.badges(code) ON DELETE CASCADE,
  earned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(member_id, badge_code)
);

-- Enable RLS
ALTER TABLE public.member_badges ENABLE ROW LEVEL SECURITY;

-- Anyone can view badges for leaderboard
CREATE POLICY "Anyone can view member badges"
ON public.member_badges FOR SELECT
USING (true);

-- Admin can manage member badges
CREATE POLICY "Admins can manage member badges"
ON public.member_badges FOR ALL
USING (is_admin() OR has_role(auth.uid(), 'operator'))
WITH CHECK (is_admin() OR has_role(auth.uid(), 'operator'));

-- =============================================
-- TABLE: book_loans (book borrowing records)
-- =============================================
CREATE TABLE public.book_loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id UUID NOT NULL REFERENCES public.members(id) ON DELETE CASCADE,
  book_id UUID NOT NULL REFERENCES public.books(id) ON DELETE CASCADE,
  borrowed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  due_date TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + INTERVAL '14 days'),
  returned_at TIMESTAMP WITH TIME ZONE,
  status loan_status NOT NULL DEFAULT 'borrowed',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.book_loans ENABLE ROW LEVEL SECURITY;

-- Members can view their own loans
CREATE POLICY "Members can view own loans"
ON public.book_loans FOR SELECT
USING (
  member_id IN (SELECT id FROM public.members WHERE user_id = auth.uid())
  OR is_admin()
  OR has_role(auth.uid(), 'operator')
);

-- Admin/operator can manage loans
CREATE POLICY "Admins can manage loans"
ON public.book_loans FOR ALL
USING (is_admin() OR has_role(auth.uid(), 'operator'))
WITH CHECK (is_admin() OR has_role(auth.uid(), 'operator'));

-- Trigger for updated_at
CREATE TRIGGER update_book_loans_updated_at
BEFORE UPDATE ON public.book_loans
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- FUNCTION: calculate_member_level
-- =============================================
CREATE OR REPLACE FUNCTION public.calculate_member_level(total_pts INTEGER)
RETURNS member_level
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
BEGIN
  IF total_pts >= 5000 THEN
    RETURN 'platinum';
  ELSIF total_pts >= 1500 THEN
    RETURN 'gold';
  ELSIF total_pts >= 500 THEN
    RETURN 'silver';
  ELSE
    RETURN 'bronze';
  END IF;
END;
$$;

-- =============================================
-- FUNCTION: add_points (main function to add points)
-- =============================================
CREATE OR REPLACE FUNCTION public.add_points(
  _member_id UUID,
  _points INTEGER,
  _type point_transaction_type,
  _description TEXT DEFAULT NULL,
  _reference_id UUID DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_total INTEGER;
  new_current INTEGER;
  new_level member_level;
BEGIN
  -- Ensure member_points record exists
  INSERT INTO public.member_points (member_id, total_points, current_points, level)
  VALUES (_member_id, 0, 0, 'bronze')
  ON CONFLICT (member_id) DO NOTHING;

  -- Update points
  UPDATE public.member_points
  SET 
    total_points = CASE WHEN _points > 0 THEN total_points + _points ELSE total_points END,
    current_points = current_points + _points,
    updated_at = now()
  WHERE member_id = _member_id
  RETURNING total_points, current_points INTO new_total, new_current;

  -- Calculate and update level
  new_level := calculate_member_level(new_total);
  UPDATE public.member_points
  SET level = new_level
  WHERE member_id = _member_id;

  -- Log transaction
  INSERT INTO public.point_transactions (member_id, points, transaction_type, description, reference_id)
  VALUES (_member_id, _points, _type, _description, _reference_id);
END;
$$;

-- =============================================
-- FUNCTION: daily_checkin
-- =============================================
CREATE OR REPLACE FUNCTION public.daily_checkin(_member_id UUID)
RETURNS TABLE(success BOOLEAN, message TEXT, points_earned INTEGER, new_streak INTEGER)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  last_checkin DATE;
  current_streak INTEGER;
  checkin_points INTEGER := 10;
  streak_bonus INTEGER := 0;
BEGIN
  -- Ensure member_points record exists
  INSERT INTO public.member_points (member_id, total_points, current_points, level)
  VALUES (_member_id, 0, 0, 'bronze')
  ON CONFLICT (member_id) DO NOTHING;

  -- Get current checkin status
  SELECT last_checkin_date, streak_days
  INTO last_checkin, current_streak
  FROM public.member_points
  WHERE member_id = _member_id;

  -- Check if already checked in today
  IF last_checkin = CURRENT_DATE THEN
    RETURN QUERY SELECT FALSE, 'Sudah check-in hari ini'::TEXT, 0, current_streak;
    RETURN;
  END IF;

  -- Calculate streak
  IF last_checkin = CURRENT_DATE - INTERVAL '1 day' THEN
    current_streak := current_streak + 1;
  ELSE
    current_streak := 1;
  END IF;

  -- Streak bonus (every 7 days)
  IF current_streak % 7 = 0 THEN
    streak_bonus := 20;
  END IF;

  -- Update member_points
  UPDATE public.member_points
  SET 
    last_checkin_date = CURRENT_DATE,
    streak_days = current_streak,
    updated_at = now()
  WHERE member_id = _member_id;

  -- Add points
  PERFORM add_points(_member_id, checkin_points + streak_bonus, 'checkin', 
    CASE WHEN streak_bonus > 0 
      THEN 'Check-in harian + bonus streak ' || current_streak || ' hari'
      ELSE 'Check-in harian'
    END);

  RETURN QUERY SELECT TRUE, 'Check-in berhasil!'::TEXT, checkin_points + streak_bonus, current_streak;
END;
$$;

-- =============================================
-- FUNCTION: check_and_award_badges
-- =============================================
CREATE OR REPLACE FUNCTION public.check_and_award_badges(_member_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  badge_rec RECORD;
  member_rec RECORD;
  loan_count INTEGER;
  donation_count INTEGER;
  membership_days INTEGER;
  already_has BOOLEAN;
BEGIN
  -- Get member stats
  SELECT mp.streak_days, mp.total_points, m.joined_at
  INTO member_rec
  FROM public.member_points mp
  JOIN public.members m ON m.id = mp.member_id
  WHERE mp.member_id = _member_id;

  -- Count loans
  SELECT COUNT(*) INTO loan_count
  FROM public.book_loans
  WHERE member_id = _member_id AND status = 'returned';

  -- Count donations
  SELECT COALESCE(SUM(book_count), 0) INTO donation_count
  FROM public.book_donations
  WHERE donor_email IN (SELECT email FROM public.members WHERE id = _member_id)
  AND status = 'approved';

  -- Calculate membership days
  membership_days := EXTRACT(DAY FROM now() - member_rec.joined_at);

  -- Check each badge
  FOR badge_rec IN SELECT * FROM public.badges LOOP
    -- Check if already has badge
    SELECT EXISTS(
      SELECT 1 FROM public.member_badges 
      WHERE member_id = _member_id AND badge_code = badge_rec.code
    ) INTO already_has;

    IF NOT already_has THEN
      -- Check requirements based on type
      IF badge_rec.requirement_type = 'loans' AND loan_count >= badge_rec.requirement_value THEN
        INSERT INTO public.member_badges (member_id, badge_code) VALUES (_member_id, badge_rec.code);
        IF badge_rec.points_reward > 0 THEN
          PERFORM add_points(_member_id, badge_rec.points_reward, 'badge_reward', 'Bonus badge: ' || badge_rec.name);
        END IF;
      ELSIF badge_rec.requirement_type = 'donations' AND donation_count >= badge_rec.requirement_value THEN
        INSERT INTO public.member_badges (member_id, badge_code) VALUES (_member_id, badge_rec.code);
        IF badge_rec.points_reward > 0 THEN
          PERFORM add_points(_member_id, badge_rec.points_reward, 'badge_reward', 'Bonus badge: ' || badge_rec.name);
        END IF;
      ELSIF badge_rec.requirement_type = 'streak' AND member_rec.streak_days >= badge_rec.requirement_value THEN
        INSERT INTO public.member_badges (member_id, badge_code) VALUES (_member_id, badge_rec.code);
        IF badge_rec.points_reward > 0 THEN
          PERFORM add_points(_member_id, badge_rec.points_reward, 'badge_reward', 'Bonus badge: ' || badge_rec.name);
        END IF;
      ELSIF badge_rec.requirement_type = 'membership_days' AND membership_days >= badge_rec.requirement_value THEN
        INSERT INTO public.member_badges (member_id, badge_code) VALUES (_member_id, badge_rec.code);
        IF badge_rec.points_reward > 0 THEN
          PERFORM add_points(_member_id, badge_rec.points_reward, 'badge_reward', 'Bonus badge: ' || badge_rec.name);
        END IF;
      ELSIF badge_rec.requirement_type = 'first_action' THEN
        INSERT INTO public.member_badges (member_id, badge_code) VALUES (_member_id, badge_rec.code);
        IF badge_rec.points_reward > 0 THEN
          PERFORM add_points(_member_id, badge_rec.points_reward, 'badge_reward', 'Bonus badge: ' || badge_rec.name);
        END IF;
      END IF;
    END IF;
  END LOOP;
END;
$$;

-- =============================================
-- FUNCTION: initialize_member_rewards (called after member registration)
-- =============================================
CREATE OR REPLACE FUNCTION public.initialize_member_rewards()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Create member_points record
  INSERT INTO public.member_points (member_id, total_points, current_points, level)
  VALUES (NEW.id, 0, 0, 'bronze');
  
  -- Award first-timer badge
  INSERT INTO public.member_badges (member_id, badge_code)
  SELECT NEW.id, 'first_timer'
  WHERE EXISTS (SELECT 1 FROM public.badges WHERE code = 'first_timer');
  
  RETURN NEW;
END;
$$;

-- Create trigger for new member registration
CREATE TRIGGER on_member_created_init_rewards
AFTER INSERT ON public.members
FOR EACH ROW
EXECUTE FUNCTION public.initialize_member_rewards();

-- =============================================
-- SEED DATA: Initial badges
-- =============================================
INSERT INTO public.badges (code, name, description, icon, requirement_type, requirement_value, points_reward) VALUES
('first_timer', 'Anggota Baru', 'Selamat datang di perpustakaan!', 'sparkles', 'first_action', 1, 50),
('pembaca_setia', 'Pembaca Setia', 'Meminjam 10 buku', 'book-open', 'loans', 10, 100),
('pecandu_buku', 'Pecandu Buku', 'Meminjam 50 buku', 'library', 'loans', 50, 500),
('dermawan', 'Dermawan', 'Mendonasikan 5 buku', 'heart', 'donations', 5, 200),
('super_dermawan', 'Super Dermawan', 'Mendonasikan 20 buku', 'heart-handshake', 'donations', 20, 500),
('rajin', 'Rajin', 'Check-in 30 hari berturut-turut', 'flame', 'streak', 30, 300),
('super_rajin', 'Super Rajin', 'Check-in 100 hari berturut-turut', 'trophy', 'streak', 100, 1000),
('veteran', 'Veteran', 'Anggota aktif selama 1 tahun', 'medal', 'membership_days', 365, 500)
ON CONFLICT (code) DO NOTHING;
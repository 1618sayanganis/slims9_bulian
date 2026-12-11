
-- =====================================================
-- FIX ALL RLS POLICIES: Change from RESTRICTIVE to PERMISSIVE
-- Root cause: All policies were created as RESTRICTIVE (AS RESTRICTIVE / default was somehow set wrong)
-- PostgreSQL requires at least one PERMISSIVE policy to grant access.
-- =====================================================

-- ========================
-- TABLE: book_donations
-- ========================
DROP POLICY IF EXISTS "Anyone can submit book donations" ON public.book_donations;
DROP POLICY IF EXISTS "Admins can view book donations" ON public.book_donations;
DROP POLICY IF EXISTS "Admins can update book donations" ON public.book_donations;
DROP POLICY IF EXISTS "Admins can delete book donations" ON public.book_donations;

CREATE POLICY "Anyone can submit book donations"
  ON public.book_donations
  AS PERMISSIVE
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Admins can view book donations"
  ON public.book_donations
  AS PERMISSIVE
  FOR SELECT
  TO authenticated
  USING (is_admin() OR has_role(auth.uid(), 'operator'::app_role));

CREATE POLICY "Admins can update book donations"
  ON public.book_donations
  AS PERMISSIVE
  FOR UPDATE
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can delete book donations"
  ON public.book_donations
  AS PERMISSIVE
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- ========================
-- TABLE: facility_bookings
-- ========================
DROP POLICY IF EXISTS "Anyone can submit bookings" ON public.facility_bookings;
DROP POLICY IF EXISTS "Admins and operators can view all bookings" ON public.facility_bookings;
DROP POLICY IF EXISTS "Admins and operators can update bookings" ON public.facility_bookings;
DROP POLICY IF EXISTS "Admins can delete bookings" ON public.facility_bookings;

CREATE POLICY "Anyone can submit bookings"
  ON public.facility_bookings
  AS PERMISSIVE
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can view approved bookings"
  ON public.facility_bookings
  AS PERMISSIVE
  FOR SELECT
  TO anon, authenticated
  USING (status IN ('pending', 'approved'));

CREATE POLICY "Admins and operators can view all bookings"
  ON public.facility_bookings
  AS PERMISSIVE
  FOR SELECT
  TO authenticated
  USING (is_admin() OR has_role(auth.uid(), 'operator'::app_role));

CREATE POLICY "Admins and operators can update bookings"
  ON public.facility_bookings
  AS PERMISSIVE
  FOR UPDATE
  TO authenticated
  USING (is_admin() OR has_role(auth.uid(), 'operator'::app_role));

CREATE POLICY "Admins can delete bookings"
  ON public.facility_bookings
  AS PERMISSIVE
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- ========================
-- TABLE: members
-- ========================
DROP POLICY IF EXISTS "Anyone can register as member" ON public.members;
DROP POLICY IF EXISTS "Members can view their own data" ON public.members;
DROP POLICY IF EXISTS "Members can update their own data" ON public.members;
DROP POLICY IF EXISTS "Admins can delete members" ON public.members;

CREATE POLICY "Anyone can register as member"
  ON public.members
  AS PERMISSIVE
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Members can view their own data"
  ON public.members
  AS PERMISSIVE
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR is_admin() OR has_role(auth.uid(), 'operator'::app_role));

CREATE POLICY "Public can lookup members by member_id"
  ON public.members
  AS PERMISSIVE
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Members can update their own data"
  ON public.members
  AS PERMISSIVE
  FOR UPDATE
  TO authenticated
  USING (user_id = auth.uid() OR is_admin());

CREATE POLICY "Admins can delete members"
  ON public.members
  AS PERMISSIVE
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- ========================
-- TABLE: books
-- ========================
DROP POLICY IF EXISTS "Anyone can view books" ON public.books;
DROP POLICY IF EXISTS "Admins can insert books" ON public.books;
DROP POLICY IF EXISTS "Admins can update books" ON public.books;
DROP POLICY IF EXISTS "Admins can delete books" ON public.books;

CREATE POLICY "Anyone can view books"
  ON public.books
  AS PERMISSIVE
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert books"
  ON public.books
  AS PERMISSIVE
  FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update books"
  ON public.books
  AS PERMISSIVE
  FOR UPDATE
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can delete books"
  ON public.books
  AS PERMISSIVE
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- ========================
-- TABLE: articles
-- ========================
DROP POLICY IF EXISTS "Articles are viewable by everyone" ON public.articles;
DROP POLICY IF EXISTS "Admins can manage articles" ON public.articles;

CREATE POLICY "Articles are viewable by everyone"
  ON public.articles
  AS PERMISSIVE
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can insert articles"
  ON public.articles
  AS PERMISSIVE
  FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update articles"
  ON public.articles
  AS PERMISSIVE
  FOR UPDATE
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can delete articles"
  ON public.articles
  AS PERMISSIVE
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- ========================
-- TABLE: facilities
-- ========================
DROP POLICY IF EXISTS "Everyone can view facilities" ON public.facilities;
DROP POLICY IF EXISTS "Admins can create facilities" ON public.facilities;
DROP POLICY IF EXISTS "Admins can update facilities" ON public.facilities;
DROP POLICY IF EXISTS "Admins can delete facilities" ON public.facilities;

CREATE POLICY "Everyone can view facilities"
  ON public.facilities
  AS PERMISSIVE
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can create facilities"
  ON public.facilities
  AS PERMISSIVE
  FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update facilities"
  ON public.facilities
  AS PERMISSIVE
  FOR UPDATE
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can delete facilities"
  ON public.facilities
  AS PERMISSIVE
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- ========================
-- TABLE: programs
-- ========================
DROP POLICY IF EXISTS "Everyone can view programs" ON public.programs;
DROP POLICY IF EXISTS "Admins can create programs" ON public.programs;
DROP POLICY IF EXISTS "Admins can update programs" ON public.programs;
DROP POLICY IF EXISTS "Admins can delete programs" ON public.programs;

CREATE POLICY "Everyone can view programs"
  ON public.programs
  AS PERMISSIVE
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can create programs"
  ON public.programs
  AS PERMISSIVE
  FOR INSERT
  TO authenticated
  WITH CHECK (is_admin());

CREATE POLICY "Admins can update programs"
  ON public.programs
  AS PERMISSIVE
  FOR UPDATE
  TO authenticated
  USING (is_admin());

CREATE POLICY "Admins can delete programs"
  ON public.programs
  AS PERMISSIVE
  FOR DELETE
  TO authenticated
  USING (is_admin());

-- ========================
-- TABLE: badges
-- ========================
DROP POLICY IF EXISTS "Anyone can view badges" ON public.badges;
DROP POLICY IF EXISTS "Admins can manage badges" ON public.badges;

CREATE POLICY "Anyone can view badges"
  ON public.badges
  AS PERMISSIVE
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage badges"
  ON public.badges
  AS PERMISSIVE
  FOR ALL
  TO authenticated
  USING (is_admin())
  WITH CHECK (is_admin());

-- ========================
-- TABLE: member_badges
-- ========================
DROP POLICY IF EXISTS "Anyone can view member badges" ON public.member_badges;
DROP POLICY IF EXISTS "Admins can manage member badges" ON public.member_badges;

CREATE POLICY "Anyone can view member badges"
  ON public.member_badges
  AS PERMISSIVE
  FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Admins can manage member badges"
  ON public.member_badges
  AS PERMISSIVE
  FOR ALL
  TO authenticated
  USING (is_admin() OR has_role(auth.uid(), 'operator'::app_role))
  WITH CHECK (is_admin() OR has_role(auth.uid(), 'operator'::app_role));

-- ========================
-- TABLE: member_points
-- ========================
DROP POLICY IF EXISTS "Members can view own points" ON public.member_points;
DROP POLICY IF EXISTS "Admins can manage points" ON public.member_points;

CREATE POLICY "Members can view own points"
  ON public.member_points
  AS PERMISSIVE
  FOR SELECT
  TO authenticated
  USING (
    member_id IN (SELECT id FROM members WHERE user_id = auth.uid())
    OR is_admin()
    OR has_role(auth.uid(), 'operator'::app_role)
  );

CREATE POLICY "Admins can manage points"
  ON public.member_points
  AS PERMISSIVE
  FOR ALL
  TO authenticated
  USING (is_admin() OR has_role(auth.uid(), 'operator'::app_role))
  WITH CHECK (is_admin() OR has_role(auth.uid(), 'operator'::app_role));

-- ========================
-- TABLE: point_transactions
-- ========================
DROP POLICY IF EXISTS "Members can view own transactions" ON public.point_transactions;
DROP POLICY IF EXISTS "Admins can manage transactions" ON public.point_transactions;

CREATE POLICY "Members can view own transactions"
  ON public.point_transactions
  AS PERMISSIVE
  FOR SELECT
  TO authenticated
  USING (
    member_id IN (SELECT id FROM members WHERE user_id = auth.uid())
    OR is_admin()
    OR has_role(auth.uid(), 'operator'::app_role)
  );

CREATE POLICY "Admins can manage transactions"
  ON public.point_transactions
  AS PERMISSIVE
  FOR ALL
  TO authenticated
  USING (is_admin() OR has_role(auth.uid(), 'operator'::app_role))
  WITH CHECK (is_admin() OR has_role(auth.uid(), 'operator'::app_role));

-- ========================
-- TABLE: book_loans
-- ========================
DROP POLICY IF EXISTS "Members can view own loans" ON public.book_loans;
DROP POLICY IF EXISTS "Admins can manage loans" ON public.book_loans;

CREATE POLICY "Members can view own loans"
  ON public.book_loans
  AS PERMISSIVE
  FOR SELECT
  TO authenticated
  USING (
    member_id IN (SELECT id FROM members WHERE user_id = auth.uid())
    OR is_admin()
    OR has_role(auth.uid(), 'operator'::app_role)
  );

CREATE POLICY "Admins can manage loans"
  ON public.book_loans
  AS PERMISSIVE
  FOR ALL
  TO authenticated
  USING (is_admin() OR has_role(auth.uid(), 'operator'::app_role))
  WITH CHECK (is_admin() OR has_role(auth.uid(), 'operator'::app_role));

-- ========================
-- TABLE: user_roles
-- ========================
DROP POLICY IF EXISTS "Users can view their own roles" ON public.user_roles;
DROP POLICY IF EXISTS "Super admins can manage user roles" ON public.user_roles;

CREATE POLICY "Users can view their own roles"
  ON public.user_roles
  AS PERMISSIVE
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid() OR is_admin());

CREATE POLICY "Super admins can manage user roles"
  ON public.user_roles
  AS PERMISSIVE
  FOR ALL
  TO authenticated
  USING (has_role(auth.uid(), 'super_admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'super_admin'::app_role));

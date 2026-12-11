DROP POLICY IF EXISTS "Public can lookup members by member_id" ON public.members;
DROP POLICY IF EXISTS "Anyone can register as member" ON public.members;
CREATE POLICY "Staff can insert members" ON public.members FOR INSERT TO authenticated
WITH CHECK (public.is_admin() OR public.has_role(auth.uid(), 'operator'::app_role));

CREATE OR REPLACE FUNCTION public.lookup_member_card(_email text)
RETURNS TABLE(id uuid, member_id text, full_name text, email text, photo_url text, status text, joined_at timestamptz, expires_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT m.id, m.member_id, m.full_name, m.email, m.photo_url, m.status, m.joined_at, m.expires_at
  FROM public.members m WHERE lower(m.email) = lower(trim(_email)) LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.lookup_member_by_code(_member_id text)
RETURNS TABLE(full_name text, status text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT m.full_name, m.status FROM public.members m WHERE m.member_id = trim(_member_id) LIMIT 1
$$;

CREATE OR REPLACE FUNCTION public.get_member_stats()
RETURNS TABLE(total_members bigint, active_members bigint, recent_joins timestamptz[])
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT count(*), count(*) FILTER (WHERE status = 'active'),
    array_agg(joined_at) FILTER (WHERE joined_at >= now() - interval '6 months')
  FROM public.members
$$;

CREATE OR REPLACE FUNCTION public.register_member(_full_name text, _email text, _phone text, _address text, _birth_date date)
RETURNS TABLE(id uuid, member_id text, full_name text, email text, photo_url text, status text, joined_at timestamptz, expires_at timestamptz)
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _uid uuid;
BEGIN
  IF coalesce(length(trim(_full_name)),0) NOT BETWEEN 1 AND 200 THEN RAISE EXCEPTION 'Nama tidak valid'; END IF;
  IF _email IS NULL OR length(_email) > 255 OR _email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN RAISE EXCEPTION 'Email tidak valid'; END IF;
  IF length(coalesce(_phone,'')) > 30 OR length(coalesce(_address,'')) > 500 THEN RAISE EXCEPTION 'Data terlalu panjang'; END IF;
  IF EXISTS (SELECT 1 FROM public.members m WHERE lower(m.email) = lower(trim(_email))) THEN RAISE EXCEPTION 'Email sudah terdaftar'; END IF;
  SELECT u.id INTO _uid FROM auth.users u WHERE lower(u.email) = lower(trim(_email)) LIMIT 1;
  RETURN QUERY INSERT INTO public.members AS m (member_id, full_name, email, phone, address, birth_date, user_id)
  VALUES ('', trim(_full_name), trim(_email), nullif(trim(_phone),''), nullif(trim(_address),''), _birth_date, _uid)
  RETURNING m.id, m.member_id, m.full_name, m.email, m.photo_url, m.status, m.joined_at, m.expires_at;
END $$;

GRANT EXECUTE ON FUNCTION public.lookup_member_card(text), public.lookup_member_by_code(text), public.get_member_stats(), public.register_member(text,text,text,text,date) TO anon, authenticated;
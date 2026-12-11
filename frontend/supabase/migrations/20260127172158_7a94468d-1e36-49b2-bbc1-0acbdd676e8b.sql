-- Create facility_bookings table
CREATE TABLE public.facility_bookings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  facility_id UUID NOT NULL REFERENCES public.facilities(id) ON DELETE CASCADE,
  booker_name TEXT NOT NULL,
  booker_email TEXT NOT NULL,
  booker_phone TEXT NOT NULL,
  organization_name TEXT,
  booking_date DATE NOT NULL,
  start_time TIME NOT NULL,
  duration_hours INTEGER NOT NULL DEFAULT 1,
  purpose TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Add validation trigger for duration (1-3 hours)
CREATE OR REPLACE FUNCTION public.validate_booking_duration()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.duration_hours < 1 OR NEW.duration_hours > 3 THEN
    RAISE EXCEPTION 'Duration must be between 1 and 3 hours';
  END IF;
  IF NEW.status NOT IN ('pending', 'approved', 'rejected', 'cancelled') THEN
    RAISE EXCEPTION 'Invalid status value';
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER validate_booking_before_insert_update
  BEFORE INSERT OR UPDATE ON public.facility_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_booking_duration();

-- Enable RLS
ALTER TABLE public.facility_bookings ENABLE ROW LEVEL SECURITY;

-- RLS Policies for facility_bookings
CREATE POLICY "Anyone can submit bookings"
  ON public.facility_bookings FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Admins and operators can view all bookings"
  ON public.facility_bookings FOR SELECT
  USING (is_admin() OR public.has_role(auth.uid(), 'operator'));

CREATE POLICY "Admins and operators can update bookings"
  ON public.facility_bookings FOR UPDATE
  USING (is_admin() OR public.has_role(auth.uid(), 'operator'));

CREATE POLICY "Admins can delete bookings"
  ON public.facility_bookings FOR DELETE
  USING (is_admin());

-- Trigger for updated_at
CREATE TRIGGER update_facility_bookings_updated_at
  BEFORE UPDATE ON public.facility_bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Create helper functions for role checking
CREATE OR REPLACE FUNCTION public.is_super_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(auth.uid(), 'super_admin')
$$;

CREATE OR REPLACE FUNCTION public.is_operator()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_role(auth.uid(), 'operator')
$$;

CREATE OR REPLACE FUNCTION public.get_user_role(_user_id uuid)
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role::text FROM public.user_roles WHERE user_id = _user_id LIMIT 1
$$;

-- Update user_roles policies for super_admin management
CREATE POLICY "Super admins can manage user roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'super_admin'))
  WITH CHECK (public.has_role(auth.uid(), 'super_admin'));
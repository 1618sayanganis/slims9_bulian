
-- Create events table for short-term activities
CREATE TABLE public.events (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  full_description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  location TEXT,
  capacity TEXT,
  image_url TEXT,
  gallery TEXT[] DEFAULT '{}'::TEXT[],
  registration_link TEXT,
  registration_deadline TIMESTAMP WITH TIME ZONE,
  status TEXT NOT NULL DEFAULT 'upcoming',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.events ENABLE ROW LEVEL SECURITY;

-- Everyone can view events
CREATE POLICY "Everyone can view events"
ON public.events FOR SELECT
USING (true);

-- Admins can create events
CREATE POLICY "Admins can create events"
ON public.events FOR INSERT
WITH CHECK (is_admin());

-- Admins can update events
CREATE POLICY "Admins can update events"
ON public.events FOR UPDATE
USING (is_admin());

-- Admins can delete events
CREATE POLICY "Admins can delete events"
ON public.events FOR DELETE
USING (is_admin());

-- Create event registrations table
CREATE TABLE public.event_registrations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  event_id UUID NOT NULL REFERENCES public.events(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'registered',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.event_registrations ENABLE ROW LEVEL SECURITY;

-- Anyone can register for events
CREATE POLICY "Anyone can register for events"
ON public.event_registrations FOR INSERT
WITH CHECK (true);

-- Admins can view registrations
CREATE POLICY "Admins can view registrations"
ON public.event_registrations FOR SELECT
USING (is_admin() OR has_role(auth.uid(), 'operator'::app_role));

-- Admins can update registrations
CREATE POLICY "Admins can update registrations"
ON public.event_registrations FOR UPDATE
USING (is_admin() OR has_role(auth.uid(), 'operator'::app_role));

-- Admins can delete registrations
CREATE POLICY "Admins can delete registrations"
ON public.event_registrations FOR DELETE
USING (is_admin());

-- Add trigger for updated_at on events
CREATE TRIGGER update_events_updated_at
BEFORE UPDATE ON public.events
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();


-- Create volunteers table
CREATE TABLE public.volunteers (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  whatsapp TEXT NOT NULL,
  member_id TEXT,
  cv_url TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.volunteers ENABLE ROW LEVEL SECURITY;

-- Anyone can submit
CREATE POLICY "Anyone can submit volunteer registration" ON public.volunteers FOR INSERT WITH CHECK (true);

-- Admins can view and manage
CREATE POLICY "Admins can view volunteers" ON public.volunteers FOR SELECT USING (is_admin() OR has_role(auth.uid(), 'operator'::app_role));
CREATE POLICY "Admins can update volunteers" ON public.volunteers FOR UPDATE USING (is_admin());
CREATE POLICY "Admins can delete volunteers" ON public.volunteers FOR DELETE USING (is_admin());

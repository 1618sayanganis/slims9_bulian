
-- Create a simple site_settings table for key-value config
CREATE TABLE public.site_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

-- Anyone can read settings
CREATE POLICY "Anyone can view settings" ON public.site_settings FOR SELECT USING (true);

-- Only admins can update
CREATE POLICY "Admins can manage settings" ON public.site_settings FOR ALL USING (is_admin()) WITH CHECK (is_admin());

-- Insert default WhatsApp number
INSERT INTO public.site_settings (key, value) VALUES ('whatsapp_number', '6281234567890');

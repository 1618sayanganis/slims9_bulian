-- Create members table for library membership
CREATE TABLE public.members (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  member_id TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  birth_date DATE,
  photo_url TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  joined_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  expires_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (now() + interval '1 year'),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can register as member"
ON public.members
FOR INSERT
WITH CHECK (true);

CREATE POLICY "Members can view their own data"
ON public.members
FOR SELECT
USING (
  user_id = auth.uid() OR 
  email = (SELECT email FROM auth.users WHERE id = auth.uid()) OR
  is_admin()
);

CREATE POLICY "Members can update their own data"
ON public.members
FOR UPDATE
USING (user_id = auth.uid() OR is_admin());

CREATE POLICY "Admins can delete members"
ON public.members
FOR DELETE
USING (is_admin());

-- Create function to generate member ID
CREATE OR REPLACE FUNCTION generate_member_id()
RETURNS TRIGGER AS $$
DECLARE
  year_part TEXT;
  sequence_num INTEGER;
  new_member_id TEXT;
BEGIN
  year_part := to_char(now(), 'YYYY');
  
  SELECT COALESCE(MAX(CAST(SUBSTRING(member_id FROM 5) AS INTEGER)), 0) + 1
  INTO sequence_num
  FROM public.members
  WHERE member_id LIKE year_part || '%';
  
  new_member_id := year_part || LPAD(sequence_num::TEXT, 4, '0');
  NEW.member_id := new_member_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Create trigger for auto-generating member ID
CREATE TRIGGER generate_member_id_trigger
BEFORE INSERT ON public.members
FOR EACH ROW
WHEN (NEW.member_id IS NULL OR NEW.member_id = '')
EXECUTE FUNCTION generate_member_id();

-- Create trigger for updating updated_at
CREATE TRIGGER update_members_updated_at
BEFORE UPDATE ON public.members
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
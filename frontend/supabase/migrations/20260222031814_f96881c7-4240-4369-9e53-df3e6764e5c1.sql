
-- 1. Create tables for Master Files
CREATE TABLE IF NOT EXISTS public.gmd (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    gmd_code VARCHAR(255) NOT NULL UNIQUE,
    gmd_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.publishers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    publisher_name VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.authors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    author_name VARCHAR(255) NOT NULL,
    author_year VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.subjects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    subject_name VARCHAR(255) NOT NULL UNIQUE,
    subject_type VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.locations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    location_name VARCHAR(255) NOT NULL UNIQUE,
    location_code VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Modify existing 'books' table to link to new master tables
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='books' AND column_name='gmd_id') THEN
    ALTER TABLE public.books ADD COLUMN gmd_id UUID REFERENCES public.gmd(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='books' AND column_name='publisher_id') THEN
    ALTER TABLE public.books ADD COLUMN publisher_id UUID REFERENCES public.publishers(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='books' AND column_name='author_id') THEN
    ALTER TABLE public.books ADD COLUMN author_id UUID REFERENCES public.authors(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='books' AND column_name='subject_id') THEN
    ALTER TABLE public.books ADD COLUMN subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='books' AND column_name='location_id') THEN
    ALTER TABLE public.books ADD COLUMN location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='books' AND column_name='call_number') THEN
    ALTER TABLE public.books ADD COLUMN call_number VARCHAR(255);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='books' AND column_name='item_code') THEN
    ALTER TABLE public.books ADD COLUMN item_code VARCHAR(255) UNIQUE;
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='books' AND column_name='edition') THEN
    ALTER TABLE public.books ADD COLUMN edition VARCHAR(100);
  END IF;
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_schema='public' AND table_name='books' AND column_name='classification') THEN
    ALTER TABLE public.books ADD COLUMN classification VARCHAR(100);
  END IF;
END $$;

-- 3. RLS for new tables
ALTER TABLE public.gmd ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.publishers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

-- Allow read access to all users
CREATE POLICY "Enable read access for all users on gmd" ON public.gmd FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users on publishers" ON public.publishers FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users on authors" ON public.authors FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users on subjects" ON public.subjects FOR SELECT USING (true);
CREATE POLICY "Enable read access for all users on locations" ON public.locations FOR SELECT USING (true);

-- Allow write access only to admins
CREATE POLICY "Enable all access for admins on gmd" ON public.gmd FOR ALL USING (
  EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin'))
);
CREATE POLICY "Enable all access for admins on publishers" ON public.publishers FOR ALL USING (
  EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin'))
);
CREATE POLICY "Enable all access for admins on authors" ON public.authors FOR ALL USING (
  EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin'))
);
CREATE POLICY "Enable all access for admins on subjects" ON public.subjects FOR ALL USING (
  EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin'))
);
CREATE POLICY "Enable all access for admins on locations" ON public.locations FOR ALL USING (
  EXISTS (SELECT 1 FROM user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin'))
);

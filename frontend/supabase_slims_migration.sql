-- Migration Script for SLiMS Features (Phase 1)
-- Run this script in your Supabase SQL Editor

-- 1. Create tables for Master Files
CREATE TABLE public.gmd (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    gmd_code VARCHAR(255) NOT NULL UNIQUE,
    gmd_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.publishers (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    publisher_name VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.authors (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    author_name VARCHAR(255) NOT NULL,
    author_year VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.subjects (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    subject_name VARCHAR(255) NOT NULL UNIQUE,
    subject_type VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE public.locations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    location_name VARCHAR(255) NOT NULL UNIQUE,
    location_code VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Modify existing 'books' table to link to new master tables
-- We add columns that reference the new tables, while keeping existing string columns as fallback/legacy for now
ALTER TABLE public.books ADD COLUMN gmd_id UUID REFERENCES public.gmd(id) ON DELETE SET NULL;
ALTER TABLE public.books ADD COLUMN publisher_id UUID REFERENCES public.publishers(id) ON DELETE SET NULL;
ALTER TABLE public.books ADD COLUMN author_id UUID REFERENCES public.authors(id) ON DELETE SET NULL;
ALTER TABLE public.books ADD COLUMN subject_id UUID REFERENCES public.subjects(id) ON DELETE SET NULL;
ALTER TABLE public.books ADD COLUMN location_id UUID REFERENCES public.locations(id) ON DELETE SET NULL;
ALTER TABLE public.books ADD COLUMN call_number VARCHAR(255);
ALTER TABLE public.books ADD COLUMN item_code VARCHAR(255) UNIQUE; -- Barcode/Item Code
ALTER TABLE public.books ADD COLUMN edition VARCHAR(100);
ALTER TABLE public.books ADD COLUMN classification VARCHAR(100);

-- 3. Additional settings for RLS (Row Level Security)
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

-- Allow write access only to admins (you might need to adjust based on your admin role logic)
-- For Supabase with the 'user_roles' table approach, we can do:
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

-- Note: RLS policies on the books table might need update if you've restricted them before, 
-- but we assume existing policies remain functional.

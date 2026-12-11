-- Run only in the external backup destination. Does not modify the source project.
BEGIN;
CREATE TABLE IF NOT EXISTS public.gmd (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), gmd_code varchar NOT NULL, gmd_name varchar NOT NULL, created_at timestamptz, updated_at timestamptz);
GRANT ALL ON public.gmd TO service_role;
ALTER TABLE public.gmd ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS public.publishers (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), publisher_name varchar NOT NULL, created_at timestamptz, updated_at timestamptz);
GRANT ALL ON public.publishers TO service_role;
ALTER TABLE public.publishers ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS public.authors (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), author_name varchar NOT NULL, author_year varchar, created_at timestamptz, updated_at timestamptz);
GRANT ALL ON public.authors TO service_role;
ALTER TABLE public.authors ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS public.subjects (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), subject_name varchar NOT NULL, subject_type varchar, created_at timestamptz, updated_at timestamptz);
GRANT ALL ON public.subjects TO service_role;
ALTER TABLE public.subjects ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS public.locations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), location_name varchar NOT NULL, location_code varchar, created_at timestamptz, updated_at timestamptz);
GRANT ALL ON public.locations TO service_role;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;
-- Source data includes personal details: safety copies have no anonymous access policies.
GRANT ALL ON public.members, public.books, public.articles TO service_role;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
COMMIT;
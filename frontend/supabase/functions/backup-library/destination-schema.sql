-- Execute in the external backup project, not in the source backend.
BEGIN;
CREATE TABLE IF NOT EXISTS public.members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid,
  member_id text NOT NULL, full_name text NOT NULL, email text NOT NULL,
  phone text, address text, birth_date date, photo_url text, status text NOT NULL,
  joined_at timestamptz NOT NULL, expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL
);
GRANT ALL ON public.members TO service_role;
ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS public.books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL,
  author text NOT NULL, category text NOT NULL, isbn text, synopsis text,
  cover_url text, publisher text, year_published integer, stock integer NOT NULL,
  created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL,
  gmd_id uuid, publisher_id uuid, author_id uuid, subject_id uuid, location_id uuid,
  call_number varchar(255), item_code varchar(255), edition varchar(100), classification varchar(100)
);
GRANT ALL ON public.books TO service_role;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
CREATE TABLE IF NOT EXISTS public.articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), wp_id integer NOT NULL,
  title text NOT NULL, slug text NOT NULL, excerpt text, content text,
  featured_image text, category text, author text, published_at timestamptz,
  created_at timestamptz NOT NULL, updated_at timestamptz NOT NULL
);
GRANT ALL ON public.articles TO service_role;
ALTER TABLE public.articles ENABLE ROW LEVEL SECURITY;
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
COMMIT;
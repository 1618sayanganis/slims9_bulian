
-- Function to generate slug from title
CREATE OR REPLACE FUNCTION public.generate_slug(title TEXT)
RETURNS TEXT AS $$
DECLARE
  slug TEXT;
BEGIN
  slug := lower(title);
  slug := regexp_replace(slug, '[^a-z0-9\s-]', '', 'g');
  slug := regexp_replace(slug, '\s+', '-', 'g');
  slug := regexp_replace(slug, '-+', '-', 'g');
  slug := trim(both '-' from slug);
  RETURN slug;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Add slug columns
ALTER TABLE public.events ADD COLUMN IF NOT EXISTS slug TEXT;
ALTER TABLE public.facilities ADD COLUMN IF NOT EXISTS slug TEXT;
ALTER TABLE public.programs ADD COLUMN IF NOT EXISTS slug TEXT;

-- Populate slugs from existing titles
UPDATE public.events SET slug = generate_slug(title) WHERE slug IS NULL;
UPDATE public.facilities SET slug = generate_slug(title) WHERE slug IS NULL;
UPDATE public.programs SET slug = generate_slug(title) WHERE slug IS NULL;

-- Handle duplicates by appending id suffix
WITH dupes AS (
  SELECT id, slug, ROW_NUMBER() OVER (PARTITION BY slug ORDER BY created_at) as rn
  FROM public.events
)
UPDATE public.events SET slug = events.slug || '-' || SUBSTRING(events.id::text, 1, 8)
FROM dupes WHERE events.id = dupes.id AND dupes.rn > 1;

WITH dupes AS (
  SELECT id, slug, ROW_NUMBER() OVER (PARTITION BY slug ORDER BY created_at) as rn
  FROM public.facilities
)
UPDATE public.facilities SET slug = facilities.slug || '-' || SUBSTRING(facilities.id::text, 1, 8)
FROM dupes WHERE facilities.id = dupes.id AND dupes.rn > 1;

WITH dupes AS (
  SELECT id, slug, ROW_NUMBER() OVER (PARTITION BY slug ORDER BY created_at) as rn
  FROM public.programs
)
UPDATE public.programs SET slug = programs.slug || '-' || SUBSTRING(programs.id::text, 1, 8)
FROM dupes WHERE programs.id = dupes.id AND dupes.rn > 1;

-- Now make slug NOT NULL and UNIQUE
ALTER TABLE public.events ALTER COLUMN slug SET NOT NULL;
ALTER TABLE public.events ADD CONSTRAINT events_slug_unique UNIQUE (slug);

ALTER TABLE public.facilities ALTER COLUMN slug SET NOT NULL;
ALTER TABLE public.facilities ADD CONSTRAINT facilities_slug_unique UNIQUE (slug);

ALTER TABLE public.programs ALTER COLUMN slug SET NOT NULL;
ALTER TABLE public.programs ADD CONSTRAINT programs_slug_unique UNIQUE (slug);

-- Trigger to auto-generate slug on insert/update
CREATE OR REPLACE FUNCTION public.auto_generate_slug()
RETURNS TRIGGER AS $$
DECLARE
  base_slug TEXT;
  final_slug TEXT;
  counter INTEGER := 0;
BEGIN
  IF NEW.slug IS NULL OR NEW.slug = '' THEN
    base_slug := generate_slug(NEW.title);
    final_slug := base_slug;
    
    LOOP
      IF NOT EXISTS (SELECT 1 FROM pg_class WHERE relname = TG_TABLE_NAME) THEN
        EXIT;
      END IF;
      
      EXECUTE format('SELECT 1 FROM %I WHERE slug = $1 AND id != $2', TG_TABLE_NAME)
        USING final_slug, NEW.id;
      
      IF NOT FOUND THEN
        EXIT;
      END IF;
      
      counter := counter + 1;
      final_slug := base_slug || '-' || counter;
    END LOOP;
    
    NEW.slug := final_slug;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER events_auto_slug BEFORE INSERT OR UPDATE ON public.events
FOR EACH ROW EXECUTE FUNCTION public.auto_generate_slug();

CREATE TRIGGER facilities_auto_slug BEFORE INSERT OR UPDATE ON public.facilities
FOR EACH ROW EXECUTE FUNCTION public.auto_generate_slug();

CREATE TRIGGER programs_auto_slug BEFORE INSERT OR UPDATE ON public.programs
FOR EACH ROW EXECUTE FUNCTION public.auto_generate_slug();

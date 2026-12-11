-- Add bookable field to facilities table
ALTER TABLE public.facilities ADD COLUMN IF NOT EXISTS bookable boolean NOT NULL DEFAULT false;
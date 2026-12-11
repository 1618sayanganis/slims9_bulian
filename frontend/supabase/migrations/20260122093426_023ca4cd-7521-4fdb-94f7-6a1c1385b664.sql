-- Add gallery column to facilities table
ALTER TABLE public.facilities 
ADD COLUMN gallery text[] DEFAULT '{}';

-- Add gallery column to programs table
ALTER TABLE public.programs 
ADD COLUMN gallery text[] DEFAULT '{}';
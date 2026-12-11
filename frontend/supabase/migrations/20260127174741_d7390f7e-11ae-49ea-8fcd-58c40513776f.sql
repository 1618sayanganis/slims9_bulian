-- Add unique constraint on isbn column for book imports
ALTER TABLE public.books ADD CONSTRAINT books_isbn_unique UNIQUE (isbn);
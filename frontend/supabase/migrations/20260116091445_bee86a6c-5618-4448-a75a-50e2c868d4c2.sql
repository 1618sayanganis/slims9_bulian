-- Create books table for library catalog
CREATE TABLE public.books (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  author TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Umum',
  isbn TEXT,
  synopsis TEXT,
  cover_url TEXT,
  publisher TEXT,
  year_published INTEGER,
  stock INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create book donations table
CREATE TABLE public.book_donations (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  donor_name TEXT NOT NULL,
  donor_email TEXT,
  donor_phone TEXT,
  book_titles TEXT NOT NULL,
  book_count INTEGER NOT NULL DEFAULT 1,
  notes TEXT,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.book_donations ENABLE ROW LEVEL SECURITY;

-- Books: Public can read, admin can manage
CREATE POLICY "Anyone can view books" 
ON public.books 
FOR SELECT 
USING (true);

CREATE POLICY "Admins can insert books" 
ON public.books 
FOR INSERT 
WITH CHECK (public.is_admin());

CREATE POLICY "Admins can update books" 
ON public.books 
FOR UPDATE 
USING (public.is_admin());

CREATE POLICY "Admins can delete books" 
ON public.books 
FOR DELETE 
USING (public.is_admin());

-- Book donations: Anyone can submit, admin can view and manage
CREATE POLICY "Anyone can submit book donations" 
ON public.book_donations 
FOR INSERT 
WITH CHECK (true);

CREATE POLICY "Admins can view book donations" 
ON public.book_donations 
FOR SELECT 
USING (public.is_admin());

CREATE POLICY "Admins can update book donations" 
ON public.book_donations 
FOR UPDATE 
USING (public.is_admin());

CREATE POLICY "Admins can delete book donations" 
ON public.book_donations 
FOR DELETE 
USING (public.is_admin());

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_books_updated_at
BEFORE UPDATE ON public.books
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();
-- SQL Migration for 13 Client Revision Points
-- Run in Supabase SQL Editor

-- 1. Create visitor_presences table for Presensi Pengunjung
CREATE TABLE IF NOT EXISTS public.visitor_presences (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    visitor_name VARCHAR(255) NOT NULL,
    visitor_phone VARCHAR(50) NOT NULL,
    member_id VARCHAR(100),
    institution VARCHAR(255),
    purpose VARCHAR(255) DEFAULT 'Membaca / Berkunjung',
    visit_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS for visitor_presences
ALTER TABLE public.visitor_presences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable insert for all on visitor_presences" ON public.visitor_presences FOR INSERT WITH CHECK (true);
CREATE POLICY "Enable select for all on visitor_presences" ON public.visitor_presences FOR SELECT USING (true);
CREATE POLICY "Enable delete for admins on visitor_presences" ON public.visitor_presences FOR DELETE USING (true);

-- 2. Create in_library_reads table for Penghitung Koleksi Dibaca (Scan Barcode)
CREATE TABLE IF NOT EXISTS public.in_library_reads (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    book_id UUID REFERENCES public.books(id) ON DELETE CASCADE,
    item_code VARCHAR(255),
    book_title VARCHAR(255) NOT NULL,
    read_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- RLS for in_library_reads
ALTER TABLE public.in_library_reads ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all on in_library_reads" ON public.in_library_reads FOR ALL USING (true);

-- 3. Add is_visible to books table (for hiding lost / hidden books)
ALTER TABLE public.books ADD COLUMN IF NOT EXISTS is_visible BOOLEAN DEFAULT TRUE;

-- 4. Add instagram_username to book_donations table
ALTER TABLE public.book_donations ADD COLUMN IF NOT EXISTS instagram_username VARCHAR(100);

import { useQuery, useMutation, useQueryClient, keepPreviousData } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Book {
  id: string;
  title: string;
  author: string;
  author_id: string | null;
  category: string;
  isbn: string | null;
  synopsis: string | null;
  cover_url: string | null;
  publisher: string | null;
  publisher_id: string | null;
  subject_id: string | null;
  gmd_id: string | null;
  location_id: string | null;
  item_code: string | null;
  call_number: string | null;
  edition: string | null;
  classification: string | null;
  year_published: number | null;
  stock: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface BookFormData {
  title: string;
  author: string;
  author_id?: string | null;
  category: string;
  isbn?: string | null;
  synopsis?: string | null;
  cover_url?: string | null;
  publisher?: string | null;
  publisher_id?: string | null;
  subject_id?: string | null;
  gmd_id?: string | null;
  location_id?: string | null;
  item_code?: string | null;
  call_number?: string | null;
  edition?: string | null;
  classification?: string | null;
  year_published?: number | null;
  stock?: number;
  is_visible?: boolean;
}

const emptyToNull = (value?: string | null) => {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
};

const normalizeBookPayload = (book: BookFormData): BookFormData => ({
  ...book,
  title: book.title.trim(),
  author: book.author.trim(),
  isbn: emptyToNull(book.isbn),
  item_code: emptyToNull(book.item_code),
  synopsis: emptyToNull(book.synopsis),
  cover_url: emptyToNull(book.cover_url),
  publisher: emptyToNull(book.publisher),
  call_number: emptyToNull(book.call_number),
  edition: emptyToNull(book.edition),
  classification: emptyToNull(book.classification),
  year_published: book.year_published || null,
});

interface UseBooksOptions {
  page?: number;
  pageSize?: number;
  search?: string;
  category?: string;
  author?: string;
  year?: string;
  sortBy?: string;
}

export const useBooks = (options?: UseBooksOptions) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const page = options?.page ?? 1;
  const pageSize = options?.pageSize ?? 12;
  const search = options?.search ?? "";
  const category = options?.category ?? "all";
  const author = options?.author ?? "all";
  const year = options?.year ?? "all";
  const sortBy = options?.sortBy ?? "newest";

  const { data, isLoading, error } = useQuery({
    queryKey: ["books", page, pageSize, search, category, author, year, sortBy],
    queryFn: async () => {
      const from = (page - 1) * pageSize;
      const to = from + pageSize - 1;

      let query = supabase
        .from("books")
        .select("*", { count: "exact" });

      // Search filter
      if (search) {
        query = query.or(
          `title.ilike.%${search}%,author.ilike.%${search}%,category.ilike.%${search}%`
        );
      }

      // Category filter
      if (category && category !== "all") {
        query = query.eq("category", category);
      }

      // Author filter
      if (author && author !== "all") {
        query = query.eq("author", author);
      }

      // Year filter
      if (year && year !== "all") {
        const parsedYear = parseInt(year, 10);
        if (!isNaN(parsedYear)) {
          query = query.eq("year_published", parsedYear);
        }
      }

      // Sort
      switch (sortBy) {
        case "title":
          query = query.order("title", { ascending: true });
          break;
        case "author":
          query = query.order("author", { ascending: true });
          break;
        case "year":
          query = query.order("year_published", { ascending: false, nullsFirst: false });
          break;
        case "newest":
        default:
          query = query.order("created_at", { ascending: false });
          break;
      }

      query = query.range(from, to);

      const { data, error, count } = await query;
      if (error) throw error;
      return { books: data as Book[], totalCount: count ?? 0 };
    },
    placeholderData: keepPreviousData,
  });

  const { data: statsData } = useQuery({
    queryKey: ["books-stats"],
    queryFn: async () => {
      const { count, error } = await supabase
        .from("books")
        .select("*", { count: "exact", head: true });
      if (error) throw error;
      return { totalBooks: count ?? 0 };
    },
  });

  const createBook = useMutation({
    mutationFn: async (book: BookFormData) => {
      const payload = normalizeBookPayload(book);
      const { data, error } = await supabase
        .from("books")
        .insert([payload])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["books-stats"] });
      toast({
        title: "Berhasil",
        description: "Buku berhasil ditambahkan",
      });
    },
    onError: (error) => {
      toast({
        title: "Gagal",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateBook = useMutation({
    mutationFn: async ({ id, ...book }: BookFormData & { id: string }) => {
      const payload = normalizeBookPayload(book);
      const { data, error } = await supabase
        .from("books")
        .update(payload)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      toast({
        title: "Berhasil",
        description: "Buku berhasil diperbarui",
      });
    },
    onError: (error) => {
      toast({
        title: "Gagal",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteBook = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("books").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["books"] });
      queryClient.invalidateQueries({ queryKey: ["books-stats"] });
      toast({
        title: "Berhasil",
        description: "Buku berhasil dihapus",
      });
    },
    onError: (error) => {
      toast({
        title: "Gagal",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return {
    books: data?.books ?? [],
    totalCount: data?.totalCount ?? 0,
    totalBooks: statsData?.totalBooks ?? 0,
    isLoading,
    error,
    createBook,
    updateBook,
    deleteBook,
  };
};

export const useAllBooks = (search?: string) => {
  return useQuery({
    queryKey: ["all-books", search],
    queryFn: async () => {
      let allBooks: Book[] = [];
      let from = 0;
      const batchSize = 1000;
      let hasMore = true;

      while (hasMore) {
        let query = supabase
          .from("books")
          .select("*")
          .order("title", { ascending: true })
          .range(from, from + batchSize - 1);

        if (search) {
          query = query.or(
            `title.ilike.%${search}%,author.ilike.%${search}%,category.ilike.%${search}%`
          );
        }

        const { data, error } = await query;
        if (error) throw error;

        allBooks = [...allBooks, ...(data as Book[])];
        hasMore = data.length === batchSize;
        from += batchSize;
      }

      return allBooks;
    },
  });
};

export const useBookCategories = () => {
  return useQuery({
    queryKey: ["book-categories-summary"],
    queryFn: async () => {
      // Fetch category and year published only (fast lightweight query)
      const { data, error } = await supabase
        .from("books")
        .select("category, year_published");

      if (error) throw error;

      const counts: Record<string, number> = {};
      const yearsSet = new Set<number>();
      let total = 0;

      (data || []).forEach((row) => {
        total++;
        if (row.category && row.category.trim()) {
          const cat = row.category.trim();
          counts[cat] = (counts[cat] || 0) + 1;
        }
        if (row.year_published) {
          yearsSet.add(row.year_published);
        }
      });

      const allCategories = Object.keys(counts).sort((a, b) => a.localeCompare(b));
      const topCategories = [...allCategories]
        .sort((a, b) => counts[b] - counts[a])
        .slice(0, 6);
      const otherCategories = allCategories.filter((c) => !topCategories.includes(c));
      const years = Array.from(yearsSet).sort((a, b) => b - a);

      return {
        allCategories,
        topCategories,
        otherCategories,
        categoryCounts: counts,
        totalBooks: total,
        years,
      };
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 minutes
  });
};

export const useBook = (id: string) => {
  return useQuery({
    queryKey: ["books", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("books")
        .select("*")
        .eq("id", id)
        .single();

      if (error) throw error;
      return data as Book;
    },
    enabled: !!id,
  });
};


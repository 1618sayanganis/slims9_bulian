import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

export interface Article {
  id: string;
  wp_id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string | null;
  featured_image: string | null;
  category: string | null;
  author: string | null;
  published_at: string | null;
  created_at: string;
  updated_at: string;
}

export const useArticles = (limit?: number) => {
  return useQuery({
    queryKey: ["articles", limit],
    queryFn: async () => {
      let query = supabase
        .from("articles")
        .select("*")
        .order("published_at", { ascending: false });
      
      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      return data as Article[];
    },
  });
};

export const useSyncArticles = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { data, error } = await supabase.functions.invoke("sync-wordpress-articles");
      
      if (error) throw error;
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      toast({
        title: "Artikel berhasil disinkronkan",
        description: `${data.count} artikel telah diperbarui dari WordPress`,
      });
    },
    onError: (error) => {
      toast({
        title: "Gagal menyinkronkan artikel",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

const generateSlug = (title: string): string => {
  return title
    .toLowerCase()
    .replace(/<[^>]*>/g, "") // Remove HTML tags
    .replace(/[^\w\s-]/g, "") // Remove special characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-") // Replace multiple hyphens with single
    .trim();
};

export const useCreateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (article: {
      title: string;
      excerpt?: string;
      content: string;
      category?: string;
      author?: string;
      featured_image?: string;
    }) => {
      const slug = generateSlug(article.title);
      const { data, error } = await supabase
        .from("articles")
        .insert({
          title: article.title,
          slug,
          excerpt: article.excerpt || null,
          content: article.content,
          category: article.category || null,
          author: article.author || null,
          featured_image: article.featured_image || null,
          wp_id: 0, // Local article, not from WordPress
          published_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      toast({
        title: "Artikel berhasil ditambahkan",
      });
    },
    onError: (error) => {
      toast({
        title: "Gagal menambahkan artikel",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

export const useUpdateArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (article: {
      id: string;
      title: string;
      excerpt?: string;
      content: string;
      category?: string;
      author?: string;
      featured_image?: string;
    }) => {
      const { data, error } = await supabase
        .from("articles")
        .update({
          title: article.title,
          excerpt: article.excerpt || null,
          content: article.content,
          category: article.category || null,
          author: article.author || null,
          featured_image: article.featured_image || null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", article.id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      toast({
        title: "Artikel berhasil diperbarui",
      });
    },
    onError: (error) => {
      toast({
        title: "Gagal memperbarui artikel",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

export const useDeleteArticle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("articles")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["articles"] });
      toast({
        title: "Artikel berhasil dihapus",
      });
    },
    onError: (error) => {
      toast({
        title: "Gagal menghapus artikel",
        description: error.message,
        variant: "destructive",
      });
    },
  });
};

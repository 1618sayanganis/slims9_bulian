import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface InLibraryRead {
  id: string;
  book_id: string;
  item_code: string | null;
  read_date: string;
  read_at: string;
  created_at: string;
}

export const useInLibraryReads = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: reads = [], isLoading } = useQuery({
    queryKey: ["in-library-reads"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("in_library_reads" as any)
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Could not load in-library reads:", error.message);
        return [] as InLibraryRead[];
      }
      return data as unknown as InLibraryRead[];
    },
  });

  const recordRead = useMutation({
    mutationFn: async ({
      book_id,
      item_code,
    }: {
      book_id: string;
      item_code?: string | null;
    }) => {
      const { data, error } = await supabase
        .from("in_library_reads" as any)
        .insert([
          {
            book_id,
            item_code: item_code || null,
            read_date: new Date().toISOString().split("T")[0],
            read_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return data as unknown as InLibraryRead;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["in-library-reads"] });
    },
    onError: (error: any) => {
      toast({
        title: "Gagal mencatat",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteRead = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("in_library_reads" as any)
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["in-library-reads"] });
      toast({ title: "Log berhasil dihapus" });
    },
  });

  return {
    reads,
    isLoading,
    recordRead,
    deleteRead,
  };
};

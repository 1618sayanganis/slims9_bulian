import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface BookDonation {
  id: string;
  donor_name: string;
  donor_email: string | null;
  donor_phone: string | null;
  book_titles: string;
  book_count: number;
  notes: string | null;
  instagram_username: string | null;
  status: string;
  created_at: string;
}

export interface BookDonationFormData {
  donor_name: string;
  donor_email?: string;
  donor_phone?: string;
  book_titles: string;
  book_count: number;
  notes?: string;
  instagram_username?: string;
}

export const useBookDonations = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: donations = [], isLoading, error } = useQuery({
    queryKey: ["book_donations"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("book_donations")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as BookDonation[];
    },
  });

  const createDonation = useMutation({
    mutationFn: async (donation: BookDonationFormData) => {
      const { data, error } = await supabase
        .from("book_donations")
        .insert([donation])
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["book_donations"] });
      toast({
        title: "Terima Kasih!",
        description: "Donasi buku Anda telah kami terima. Tim kami akan segera menghubungi Anda.",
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

  const updateDonationStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { data, error } = await supabase
        .from("book_donations")
        .update({ status })
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["book_donations"] });
      toast({
        title: "Berhasil",
        description: "Status donasi berhasil diperbarui",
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

  const deleteDonation = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("book_donations").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["book_donations"] });
      toast({
        title: "Berhasil",
        description: "Donasi berhasil dihapus",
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
    donations,
    isLoading,
    error,
    createDonation,
    updateDonationStatus,
    deleteDonation,
  };
};

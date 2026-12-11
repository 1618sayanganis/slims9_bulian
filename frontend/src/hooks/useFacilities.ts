import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { toast } from "sonner";

type Facility = Tables<"facilities">;
type FacilityInsert = TablesInsert<"facilities">;
type FacilityUpdate = TablesUpdate<"facilities">;

export const useFacilities = () => {
  return useQuery({
    queryKey: ["facilities"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("facilities")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Facility[];
    },
  });
};

export const useFacility = (id: string) => {
  return useQuery({
    queryKey: ["facilities", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("facilities")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data as Facility | null;
    },
    enabled: !!id,
  });
};

export const useFacilityBySlug = (slug: string) => {
  return useQuery({
    queryKey: ["facilities", "slug", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("facilities")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (error) throw error;
      return data as Facility | null;
    },
    enabled: !!slug,
  });
};

export const useCreateFacility = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (facility: FacilityInsert) => {
      const { data, error } = await supabase
        .from("facilities")
        .insert(facility)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["facilities"] });
      toast.success("Fasilitas berhasil ditambahkan!");
    },
    onError: (error) => {
      console.error("Error creating facility:", error);
      toast.error("Gagal menambahkan fasilitas");
    },
  });
};

export const useUpdateFacility = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: FacilityUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("facilities")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["facilities"] });
      toast.success("Fasilitas berhasil diperbarui!");
    },
    onError: (error) => {
      console.error("Error updating facility:", error);
      toast.error("Gagal memperbarui fasilitas");
    },
  });
};

export const useDeleteFacility = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("facilities")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["facilities"] });
      toast.success("Fasilitas berhasil dihapus!");
    },
    onError: (error) => {
      console.error("Error deleting facility:", error);
      toast.error("Gagal menghapus fasilitas");
    },
  });
};

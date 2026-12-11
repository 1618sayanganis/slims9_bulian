import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Tables, TablesInsert, TablesUpdate } from "@/integrations/supabase/types";
import { toast } from "sonner";

type Program = Tables<"programs">;
type ProgramInsert = TablesInsert<"programs">;
type ProgramUpdate = TablesUpdate<"programs">;

export const usePrograms = () => {
  return useQuery({
    queryKey: ["programs"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("programs")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Program[];
    },
  });
};

export const useProgram = (id: string) => {
  return useQuery({
    queryKey: ["programs", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("programs")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data as Program | null;
    },
    enabled: !!id,
  });
};

export const useProgramBySlug = (slug: string) => {
  return useQuery({
    queryKey: ["programs", "slug", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("programs")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (error) throw error;
      return data as Program | null;
    },
    enabled: !!slug,
  });
};

export const useCreateProgram = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (program: ProgramInsert) => {
      const { data, error } = await supabase
        .from("programs")
        .insert(program)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      toast.success("Program berhasil ditambahkan!");
    },
    onError: (error) => {
      console.error("Error creating program:", error);
      toast.error("Gagal menambahkan program");
    },
  });
};

export const useUpdateProgram = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: ProgramUpdate & { id: string }) => {
      const { data, error } = await supabase
        .from("programs")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      toast.success("Program berhasil diperbarui!");
    },
    onError: (error) => {
      console.error("Error updating program:", error);
      toast.error("Gagal memperbarui program");
    },
  });
};

export const useDeleteProgram = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("programs")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["programs"] });
      toast.success("Program berhasil dihapus!");
    },
    onError: (error) => {
      console.error("Error deleting program:", error);
      toast.error("Gagal menghapus program");
    },
  });
};

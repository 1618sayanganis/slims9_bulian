import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface VisitorPresence {
  id: string;
  visitor_name: string;
  visitor_phone: string;
  member_id: string | null;
  institution: string | null;
  purpose: string | null;
  visit_date: string;
  created_at: string;
}

export interface VisitorPresenceInput {
  visitor_name: string;
  visitor_phone: string;
  member_id?: string | null;
  institution?: string | null;
  purpose?: string | null;
}

export const useVisitorAttendance = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: visitors = [], isLoading } = useQuery({
    queryKey: ["visitor-presences"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("visitor_presences" as any)
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        console.warn("Could not load visitor presences:", error.message);
        return [] as VisitorPresence[];
      }
      return data as unknown as VisitorPresence[];
    },
  });

  const recordAttendance = useMutation({
    mutationFn: async (payload: VisitorPresenceInput) => {
      const { data, error } = await supabase
        .from("visitor_presences" as any)
        .insert([
          {
            visitor_name: payload.visitor_name.trim(),
            visitor_phone: payload.visitor_phone.trim(),
            member_id: payload.member_id?.trim() || null,
            institution: payload.institution?.trim() || null,
            purpose: payload.purpose?.trim() || "Membaca / Berkunjung",
            visit_date: new Date().toISOString().split("T")[0],
          },
        ])
        .select()
        .single();

      if (error) throw error;
      return data as unknown as VisitorPresence;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["visitor-presences"] });
    },
    onError: (error: any) => {
      toast({
        title: "Gagal menyimpan presensi",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteAttendance = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("visitor_presences" as any)
        .delete()
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["visitor-presences"] });
      toast({ title: "Data presensi dihapus" });
    },
  });

  return {
    visitors,
    isLoading,
    recordAttendance,
    deleteAttendance,
  };
};

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface Event {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  full_description: string | null;
  start_date: string;
  end_date: string;
  location: string | null;
  capacity: string | null;
  image_url: string | null;
  gallery: string[] | null;
  registration_link: string | null;
  registration_deadline: string | null;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface EventInsert {
  title: string;
  description?: string | null;
  full_description?: string | null;
  start_date: string;
  end_date: string;
  location?: string | null;
  capacity?: string | null;
  image_url?: string | null;
  gallery?: string[];
  registration_link?: string | null;
  registration_deadline?: string | null;
  status?: string;
}

export interface EventUpdate extends Partial<EventInsert> {
  id: string;
}

export const useEvents = (limit?: number) => {
  return useQuery({
    queryKey: ["events", limit],
    queryFn: async () => {
      let query = supabase
        .from("events")
        .select("*")
        .order("start_date", { ascending: true });

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Event[];
    },
  });
};

export const useUpcomingEvents = (limit?: number) => {
  return useQuery({
    queryKey: ["events", "upcoming", limit],
    queryFn: async () => {
      const today = new Date().toISOString().split("T")[0];
      let query = supabase
        .from("events")
        .select("*")
        .gte("end_date", today)
        .order("start_date", { ascending: true });

      if (limit) {
        query = query.limit(limit);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as Event[];
    },
  });
};

export const useEvent = (id: string) => {
  return useQuery({
    queryKey: ["events", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data as Event | null;
    },
    enabled: !!id,
  });
};

export const useEventBySlug = (slug: string) => {
  return useQuery({
    queryKey: ["events", "slug", slug],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("events")
        .select("*")
        .eq("slug", slug)
        .maybeSingle();

      if (error) throw error;
      return data as Event | null;
    },
    enabled: !!slug,
  });
};

export const useCreateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (event: EventInsert) => {
      const { data, error } = await supabase
        .from("events")
        .insert([{ ...event, slug: '' }] as any)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Event berhasil ditambahkan!");
    },
    onError: (error) => {
      console.error("Error creating event:", error);
      toast.error("Gagal menambahkan event");
    },
  });
};

export const useUpdateEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: EventUpdate) => {
      const { data, error } = await supabase
        .from("events")
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Event berhasil diperbarui!");
    },
    onError: (error) => {
      console.error("Error updating event:", error);
      toast.error("Gagal memperbarui event");
    },
  });
};

export const useDeleteEvent = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("events")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["events"] });
      toast.success("Event berhasil dihapus!");
    },
    onError: (error) => {
      console.error("Error deleting event:", error);
      toast.error("Gagal menghapus event");
    },
  });
};

export const useEventRegistrations = (eventId: string) => {
  return useQuery({
    queryKey: ["event-registrations", eventId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_registrations")
        .select("*")
        .eq("event_id", eventId)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data;
    },
    enabled: !!eventId,
  });
};

export const useCreateEventRegistration = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (registration: {
      event_id: string;
      full_name: string;
      email: string;
      phone?: string;
      notes?: string;
    }) => {
      const { data, error } = await supabase
        .from("event_registrations")
        .insert(registration)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["event-registrations", variables.event_id] });
      toast.success("Pendaftaran berhasil!");
    },
    onError: (error) => {
      console.error("Error registering:", error);
      toast.error("Gagal mendaftar");
    },
  });
};

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface FacilityBooking {
  id: string;
  facility_id: string;
  booker_name: string;
  booker_email: string;
  booker_phone: string;
  organization_name: string | null;
  booking_date: string;
  start_time: string;
  duration_hours: number;
  purpose: string;
  status: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateBookingData {
  facility_id: string;
  booker_name: string;
  booker_email: string;
  booker_phone: string;
  organization_name?: string;
  booking_date: string;
  start_time: string;
  duration_hours: number;
  purpose: string;
}

export const useFacilityBookings = (facilityId?: string) => {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ["facility-bookings", facilityId],
    queryFn: async () => {
      let query = supabase
        .from("facility_bookings")
        .select("*")
        .order("booking_date", { ascending: true });

      if (facilityId) {
        query = query.eq("facility_id", facilityId);
      }

      const { data, error } = await query;
      if (error) throw error;
      return data as FacilityBooking[];
    },
  });

  const createBooking = useMutation({
    mutationFn: async (data: CreateBookingData) => {
      const { error } = await supabase.from("facility_bookings").insert(data);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["facility-bookings"] });
      toast({
        title: "Booking Berhasil",
        description: "Permintaan booking Anda telah dikirim. Kami akan menghubungi Anda untuk konfirmasi.",
      });
    },
    onError: (error) => {
      console.error("Error creating booking:", error);
      toast({
        title: "Gagal Membuat Booking",
        description: "Terjadi kesalahan. Silakan coba lagi.",
        variant: "destructive",
      });
    },
  });

  const updateBookingStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("facility_bookings")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["facility-bookings"] });
      toast({
        title: "Status Diperbarui",
        description: "Status booking berhasil diperbarui.",
      });
    },
  });

  return {
    bookings,
    isLoading,
    createBooking,
    updateBookingStatus,
  };
};

export const useBookedSlots = (facilityId: string, date: Date | undefined) => {
  return useQuery({
    queryKey: ["booked-slots", facilityId, date?.toISOString()],
    queryFn: async () => {
      if (!date) return [];
      
      const dateStr = date.toISOString().split("T")[0];
      const { data, error } = await supabase
        .from("facility_bookings")
        .select("start_time, duration_hours")
        .eq("facility_id", facilityId)
        .eq("booking_date", dateStr)
        .in("status", ["pending", "approved"]);

      if (error) throw error;
      return data || [];
    },
    enabled: !!facilityId && !!date,
  });
};

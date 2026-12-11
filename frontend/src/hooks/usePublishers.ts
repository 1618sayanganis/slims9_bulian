import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type Publisher = {
    id: string;
    publisher_name: string;
    created_at: string;
};

export type PublisherFormData = {
    publisher_name: string;
};

export const usePublishers = () => {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: publishers = [], isLoading } = useQuery({
        queryKey: ["publishers"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("publishers")
                .select("*")
                .order("publisher_name", { ascending: true });

            if (error) throw error;
            return data as Publisher[];
        },
    });

    const createPublisher = useMutation({
        mutationFn: async (newPublisher: PublisherFormData) => {
            const { data, error } = await supabase
                .from("publishers")
                .insert([newPublisher])
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["publishers"] });
            toast({
                title: "Penerbit berhasil ditambahkan",
                description: "Data penerbit baru telah tersimpan di sistem.",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Gagal menambahkan penerbit",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updatePublisher = useMutation({
        mutationFn: async (publisher: PublisherFormData & { id: string }) => {
            const { data, error } = await supabase
                .from("publishers")
                .update({
                    publisher_name: publisher.publisher_name,
                })
                .eq("id", publisher.id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["publishers"] });
            toast({
                title: "Penerbit berhasil diperbarui",
                description: "Perubahan data penerbit telah tersimpan.",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Gagal memperbarui penerbit",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deletePublisher = useMutation({
        mutationFn: async (id: string) => {
            const { error } = await supabase.from("publishers").delete().eq("id", id);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["publishers"] });
            toast({
                title: "Penerbit berhasil dihapus",
                description: "Data penerbit telah dihapus dari sistem.",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Gagal menghapus penerbit",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    return {
        publishers,
        isLoading,
        createPublisher,
        updatePublisher,
        deletePublisher,
    };
};

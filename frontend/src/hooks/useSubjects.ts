import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type Subject = {
    id: string;
    subject_name: string;
    subject_type: string | null;
    created_at: string;
};

export type SubjectFormData = {
    subject_name: string;
    subject_type?: string;
};

export const useSubjects = () => {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: subjects = [], isLoading } = useQuery({
        queryKey: ["subjects"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("subjects")
                .select("*")
                .order("subject_name", { ascending: true });

            if (error) throw error;
            return data as Subject[];
        },
    });

    const createSubject = useMutation({
        mutationFn: async (newSubject: SubjectFormData) => {
            const { data, error } = await supabase
                .from("subjects")
                .insert([newSubject])
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["subjects"] });
            toast({
                title: "Subjek berhasil ditambahkan",
                description: "Data subjek baru telah tersimpan di sistem.",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Gagal menambahkan subjek",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updateSubject = useMutation({
        mutationFn: async (subject: SubjectFormData & { id: string }) => {
            const { data, error } = await supabase
                .from("subjects")
                .update({
                    subject_name: subject.subject_name,
                    subject_type: subject.subject_type,
                })
                .eq("id", subject.id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["subjects"] });
            toast({
                title: "Subjek berhasil diperbarui",
                description: "Perubahan data subjek telah tersimpan.",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Gagal memperbarui subjek",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deleteSubject = useMutation({
        mutationFn: async (id: string) => {
            const { error } = await supabase.from("subjects").delete().eq("id", id);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["subjects"] });
            toast({
                title: "Subjek berhasil dihapus",
                description: "Data subjek telah dihapus dari sistem.",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Gagal menghapus subjek",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    return {
        subjects,
        isLoading,
        createSubject,
        updateSubject,
        deleteSubject,
    };
};

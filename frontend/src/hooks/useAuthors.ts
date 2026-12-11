import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export type Author = {
    id: string;
    author_name: string;
    author_year: string | null;
    created_at: string;
};

export type AuthorFormData = {
    author_name: string;
    author_year?: string;
};

export const useAuthors = () => {
    const { toast } = useToast();
    const queryClient = useQueryClient();

    const { data: authors = [], isLoading } = useQuery({
        queryKey: ["authors"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("authors")
                .select("*")
                .order("author_name", { ascending: true });

            if (error) throw error;
            return data as Author[];
        },
    });

    const createAuthor = useMutation({
        mutationFn: async (newAuthor: AuthorFormData) => {
            const { data, error } = await supabase
                .from("authors")
                .insert([newAuthor])
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["authors"] });
            toast({
                title: "Penulis berhasil ditambahkan",
                description: "Data penulis baru telah tersimpan di sistem.",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Gagal menambahkan penulis",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const updateAuthor = useMutation({
        mutationFn: async (author: AuthorFormData & { id: string }) => {
            const { data, error } = await supabase
                .from("authors")
                .update({
                    author_name: author.author_name,
                    author_year: author.author_year,
                })
                .eq("id", author.id)
                .select()
                .single();

            if (error) throw error;
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["authors"] });
            toast({
                title: "Penulis berhasil diperbarui",
                description: "Perubahan data penulis telah tersimpan.",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Gagal memperbarui penulis",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    const deleteAuthor = useMutation({
        mutationFn: async (id: string) => {
            const { error } = await supabase.from("authors").delete().eq("id", id);
            if (error) throw error;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["authors"] });
            toast({
                title: "Penulis berhasil dihapus",
                description: "Data penulis telah dihapus dari sistem.",
            });
        },
        onError: (error: any) => {
            toast({
                title: "Gagal menghapus penulis",
                description: error.message,
                variant: "destructive",
            });
        },
    });

    return {
        authors,
        isLoading,
        createAuthor,
        updateAuthor,
        deleteAuthor,
    };
};

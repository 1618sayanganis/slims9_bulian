import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Loader2 } from "lucide-react";
import { Author, AuthorFormData } from "@/hooks/useAuthors";

const formSchema = z.object({
    author_name: z.string().min(2, "Nama penulis minimal 2 karakter"),
    author_year: z.string().optional(),
});

interface AuthorFormProps {
    initialData?: Author;
    onSubmit: (data: AuthorFormData) => void;
    isLoading: boolean;
}

const AuthorForm = ({ initialData, onSubmit, isLoading }: AuthorFormProps) => {
    const form = useForm<AuthorFormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            author_name: initialData?.author_name || "",
            author_year: initialData?.author_year || "",
        },
    });

    useEffect(() => {
        if (initialData) {
            form.reset({
                author_name: initialData.author_name,
                author_year: initialData.author_year || "",
            });
        }
    }, [initialData, form]);

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="author_name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nama Penulis</FormLabel>
                            <FormControl>
                                <Input placeholder="Masukkan nama penulis..." {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="author_year"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tahun Penulis (Opsional)</FormLabel>
                            <FormControl>
                                <Input placeholder="Contoh: 1945-" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {initialData ? "Simpan Perubahan" : "Simpan Penulis"}
                    </Button>
                </div>
            </form>
        </Form>
    );
};

export default AuthorForm;

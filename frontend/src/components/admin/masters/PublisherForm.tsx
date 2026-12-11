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
import { Publisher, PublisherFormData } from "@/hooks/usePublishers";

const formSchema = z.object({
    publisher_name: z.string().min(2, "Nama penerbit minimal 2 karakter"),
});

interface PublisherFormProps {
    initialData?: Publisher;
    onSubmit: (data: PublisherFormData) => void;
    isLoading: boolean;
}

const PublisherForm = ({ initialData, onSubmit, isLoading }: PublisherFormProps) => {
    const form = useForm<PublisherFormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            publisher_name: initialData?.publisher_name || "",
        },
    });

    useEffect(() => {
        if (initialData) {
            form.reset({
                publisher_name: initialData.publisher_name,
            });
        }
    }, [initialData, form]);

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="publisher_name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nama Penerbit</FormLabel>
                            <FormControl>
                                <Input placeholder="Contoh: Gramedia Pustaka Utama" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {initialData ? "Simpan Perubahan" : "Simpan Penerbit"}
                    </Button>
                </div>
            </form>
        </Form>
    );
};

export default PublisherForm;

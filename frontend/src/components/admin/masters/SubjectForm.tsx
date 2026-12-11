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
import { Subject, SubjectFormData } from "@/hooks/useSubjects";

const formSchema = z.object({
    subject_name: z.string().min(2, "Nama subjek minimal 2 karakter"),
    subject_type: z.string().optional(),
});

interface SubjectFormProps {
    initialData?: Subject;
    onSubmit: (data: SubjectFormData) => void;
    isLoading: boolean;
}

const SubjectForm = ({ initialData, onSubmit, isLoading }: SubjectFormProps) => {
    const form = useForm<SubjectFormData>({
        resolver: zodResolver(formSchema),
        defaultValues: {
            subject_name: initialData?.subject_name || "",
            subject_type: initialData?.subject_type || "",
        },
    });

    useEffect(() => {
        if (initialData) {
            form.reset({
                subject_name: initialData.subject_name,
                subject_type: initialData.subject_type || "",
            });
        }
    }, [initialData, form]);

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                    control={form.control}
                    name="subject_name"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Nama Subjek</FormLabel>
                            <FormControl>
                                <Input placeholder="Contoh: Pemrograman Internet" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="subject_type"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Tipe Subjek (Opsional)</FormLabel>
                            <FormControl>
                                <Input placeholder="Contoh: Topic" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <div className="flex justify-end pt-4">
                    <Button type="submit" disabled={isLoading}>
                        {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {initialData ? "Simpan Perubahan" : "Simpan Subjek"}
                    </Button>
                </div>
            </form>
        </Form>
    );
};

export default SubjectForm;

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Loader2, CheckCircle } from "lucide-react";
import { useCreateEventRegistration } from "@/hooks/useEvents";
import { useState } from "react";

const registrationSchema = z.object({
  full_name: z.string().min(1, "Nama lengkap harus diisi"),
  email: z.string().email("Email tidak valid"),
  phone: z.string().optional(),
  notes: z.string().optional(),
});

type RegistrationFormData = z.infer<typeof registrationSchema>;

interface EventRegistrationFormProps {
  eventId: string;
  eventTitle: string;
}

const EventRegistrationForm: React.FC<EventRegistrationFormProps> = ({
  eventId,
  eventTitle,
}) => {
  const [isSuccess, setIsSuccess] = useState(false);
  const createRegistration = useCreateEventRegistration();

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      full_name: "",
      email: "",
      phone: "",
      notes: "",
    },
  });

  const onSubmit = async (data: RegistrationFormData) => {
    await createRegistration.mutateAsync({
      event_id: eventId,
      full_name: data.full_name,
      email: data.email,
      phone: data.phone || undefined,
      notes: data.notes || undefined,
    });
    setIsSuccess(true);
    form.reset();
  };

  if (isSuccess) {
    return (
      <div className="text-center py-8 space-y-4">
        <CheckCircle className="h-12 w-12 text-primary mx-auto" />
        <h3 className="text-xl font-semibold text-foreground">Pendaftaran Berhasil!</h3>
        <p className="text-foreground/70">
          Anda telah terdaftar untuk <strong>{eventTitle}</strong>.
        </p>
        <Button
          variant="outline"
          onClick={() => setIsSuccess(false)}
        >
          Daftar Lagi
        </Button>
      </div>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="full_name"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Nama Lengkap *</FormLabel>
              <FormControl>
                <Input placeholder="Nama lengkap Anda" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email *</FormLabel>
              <FormControl>
                <Input type="email" placeholder="email@contoh.com" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>No. Telepon</FormLabel>
              <FormControl>
                <Input placeholder="08xxxxxxxxxx" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Catatan</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Catatan tambahan (opsional)"
                  rows={3}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <Button
          type="submit"
          className="w-full"
          disabled={createRegistration.isPending}
        >
          {createRegistration.isPending && (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          )}
          Daftar Sekarang
        </Button>
      </form>
    </Form>
  );
};

export default EventRegistrationForm;

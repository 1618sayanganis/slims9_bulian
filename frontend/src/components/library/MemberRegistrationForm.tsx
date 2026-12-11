import { useState } from "react";
import { motion } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { User, Mail, Phone, MapPin, Calendar, Loader2, CheckCircle2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Member } from "@/hooks/useMembers";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

const registrationSchema = z.object({
  full_name: z.string().min(3, "Nama lengkap minimal 3 karakter"),
  email: z.string().email("Email tidak valid"),
  password: z.string().min(6, "Password minimal 6 karakter"),
  phone: z.string().optional(),
  address: z.string().optional(),
  birth_date: z.string().optional(),
});

type RegistrationFormData = z.infer<typeof registrationSchema>;

interface MemberRegistrationFormProps {
  onSuccess?: (member: Member) => void;
}

const MemberRegistrationForm = ({ onSuccess }: MemberRegistrationFormProps) => {
  const [registeredMember, setRegisteredMember] = useState<Member | null>(null);
  const [isRegistering, setIsRegistering] = useState(false);
  const { toast } = useToast();

  const form = useForm<RegistrationFormData>({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      full_name: "",
      email: "",
      password: "",
      phone: "",
      address: "",
      birth_date: "",
    },
  });

  const onSubmit = async (data: RegistrationFormData) => {
    try {
      // 1. Create auth account
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard-anggota`,
        },
      });

      if (authError) throw authError;

      // 2. Create member record linked to auth user
      void authData;
      setIsRegistering(true);
      const { data: member, error: regError } = await supabase
        .rpc("register_member", {
          _full_name: data.full_name,
          _email: data.email,
          _phone: data.phone || null,
          _address: data.address || null,
          _birth_date: data.birth_date || null,
        })
        .single();
      setIsRegistering(false);
      if (regError) {
        toast({ title: "Pendaftaran gagal", description: regError.message, variant: "destructive" });
        throw regError;
      }
      setRegisteredMember(member as unknown as Member);
      onSuccess?.(member as unknown as Member);
    } catch (error) {
      setIsRegistering(false);
      console.error("Registration error:", error);
    }
  };

  if (registeredMember) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center py-8"
      >
        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-green-500" />
        </div>
        <h3 className="text-2xl font-bold text-foreground mb-2">Pendaftaran Berhasil!</h3>
        <p className="text-muted-foreground mb-4">
          Selamat datang, <span className="font-semibold text-foreground">{registeredMember.full_name}</span>! Anda kini terdaftar sebagai anggota Perpustakaan Ruang Literasi Kaliurang.
        </p>
        <p className="text-lg font-semibold text-primary mb-2">
          No. Anggota: {registeredMember.member_id}
        </p>
        <p className="text-sm text-muted-foreground mb-6">
          Silakan tunjukkan nomor anggota ini kepada pustakawan untuk mendapatkan pelayanan perpustakaan.
        </p>
        <Button onClick={() => setRegisteredMember(null)} variant="outline">
          Daftar Anggota Lain
        </Button>
      </motion.div>
    );
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <User className="w-5 h-5 text-primary" />
          Formulir Pendaftaran Anggota
        </CardTitle>
        <CardDescription>
          Isi data diri Anda untuk mendaftar sebagai anggota perpustakaan
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="full_name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nama Lengkap *</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <Input {...field} placeholder="Masukkan nama lengkap" className="pl-10" />
                    </div>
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
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <Input {...field} type="email" placeholder="email@contoh.com" className="pl-10" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password *</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <Input {...field} type="password" placeholder="Minimal 6 karakter" className="pl-10" />
                    </div>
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
                  <FormLabel>Nomor Telepon</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <Input {...field} placeholder="08xxxxxxxxxx" className="pl-10" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="birth_date"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tanggal Lahir</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground pointer-events-none" size={18} />
                      <Input {...field} type="date" className="pl-10 cursor-pointer" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Alamat</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-3 text-muted-foreground" size={18} />
                      <Textarea {...field} placeholder="Masukkan alamat lengkap" className="pl-10 min-h-[80px]" />
                    </div>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <Button
              type="submit"
              className="w-full"
              disabled={isRegistering}
            >
              {isRegistering ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Mendaftar...
                </>
              ) : (
                "Daftar Sekarang"
              )}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
};

export default MemberRegistrationForm;

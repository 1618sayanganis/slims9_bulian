import { useState, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Users, CheckCircle, XCircle, Loader2, Upload, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "react-router-dom";

const VolunteerForm = () => {
  const { toast } = useToast();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    whatsapp: "",
    memberId: "",
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [memberStatus, setMemberStatus] = useState<"idle" | "checking" | "found" | "not_found">("idle");
  const [memberName, setMemberName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const checkMembership = async (memberId: string) => {
    if (!memberId.trim()) {
      setMemberStatus("idle");
      return;
    }

    setMemberStatus("checking");
    try {
      const { data, error } = await supabase
        .rpc("lookup_member_by_code", { _member_id: memberId.trim() })
        .maybeSingle();

      if (error) throw error;

      if (data && data.status === "active") {
        setMemberStatus("found");
        setMemberName(data.full_name);
      } else {
        setMemberStatus("not_found");
        setMemberName("");
      }
    } catch (error) {
      console.error("Error checking membership:", error);
      setMemberStatus("not_found");
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "File terlalu besar",
          description: "Ukuran file maksimal 5MB",
          variant: "destructive",
        });
        return;
      }
      setCvFile(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      let cvUrl: string | null = null;

      // Upload CV file if present
      if (cvFile) {
        const fileExt = cvFile.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
        const filePath = `volunteers/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from("images")
          .upload(filePath, cvFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("images")
          .getPublicUrl(filePath);
        cvUrl = urlData.publicUrl;
      }

      // Save volunteer data
      const { error } = await supabase
        .from("volunteers" as any)
        .insert({
          name: formData.name,
          email: formData.email,
          whatsapp: formData.whatsapp,
          member_id: formData.memberId || null,
          cv_url: cvUrl,
        } as any);

      if (error) throw error;

      toast({
        title: "Pendaftaran Berhasil",
        description: "Terima kasih! Pendaftaran volunteer Anda sudah kami terima.",
      });
      setFormData({ name: "", email: "", whatsapp: "", memberId: "" });
      setCvFile(null);
      setMemberStatus("idle");
    } catch (error) {
      console.error("Volunteer registration error:", error);
      toast({
        title: "Gagal Mendaftar",
        description: "Terjadi kesalahan. Silakan coba lagi.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="volunteer" className="py-24 px-6 bg-secondary/30">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 40 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h2 className="section-title">Ingin menjadi Volunteer?</h2>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          onSubmit={handleSubmit}
          className="space-y-6 bg-card p-8 rounded-2xl border border-border"
        >
          <div>
            <label className="block text-sm font-medium mb-2">
              Your Name <span className="text-primary">*</span>
            </label>
            <Input
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-secondary border-border focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Email address <span className="text-primary">*</span>
            </label>
            <Input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="bg-secondary border-border focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              No. WhatsApp <span className="text-primary">*</span>
            </label>
            <Input
              required
              value={formData.whatsapp}
              onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
              className="bg-secondary border-border focus:border-primary"
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              ID Anggota Perpustakaan (opsional)
            </label>
            <div className="flex gap-2">
              <Input
                value={formData.memberId}
                onChange={(e) => {
                  setFormData({ ...formData, memberId: e.target.value });
                  setMemberStatus("idle");
                }}
                onBlur={() => checkMembership(formData.memberId)}
                className="bg-secondary border-border focus:border-primary"
                placeholder="Masukkan ID anggota"
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => checkMembership(formData.memberId)}
                disabled={memberStatus === "checking"}
              >
                {memberStatus === "checking" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Cek"}
              </Button>
            </div>
            {memberStatus === "found" && (
              <div className="flex items-center gap-2 mt-2 text-green-500 text-sm">
                <CheckCircle size={16} />
                <span>Anggota aktif: {memberName}</span>
              </div>
            )}
            {memberStatus === "not_found" && (
              <div className="flex items-center gap-2 mt-2 text-destructive text-sm">
                <XCircle size={16} />
                <span>ID tidak ditemukan atau tidak aktif</span>
              </div>
            )}
            <Link 
              to="/perpustakaan" 
              className="text-xs text-primary hover:underline mt-1 inline-flex items-center gap-1"
            >
              Belum punya ID? Daftar di sini <ExternalLink size={12} />
            </Link>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Drop Your CV <span className="text-primary">*</span>
            </label>
            <div className="relative">
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileChange}
                className="hidden"
                id="cv-upload"
                required
              />
              <label
                htmlFor="cv-upload"
                className="flex items-center justify-center gap-2 w-full p-4 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors bg-secondary"
              >
                <Upload size={20} className="text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {cvFile ? cvFile.name : "Drop your CV here (PDF, DOC, DOCX - max 5MB)"}
                </span>
              </label>
            </div>
          </div>

          <div className="p-4 bg-secondary/50 rounded-lg border border-border">
            <p className="text-sm text-muted-foreground">
              Dengan mendaftar, Anda menyetujui{" "}
              <a 
                href="https://ruangliterasikaliurang.id/syarat-ketentuan-volunteer" 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Syarat & Ketentuan Volunteer
              </a>
            </p>
          </div>

          <p className="text-xs text-muted-foreground italic">
            Fields marked with an asterisk (*) are required!
          </p>

          <Button
            type="submit"
            disabled={isSubmitting || !cvFile}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-6"
          >
            {isSubmitting ? "Mengirim..." : "Daftar Volunteer"}
          </Button>
        </motion.form>
      </motion.div>
    </section>
  );
};

export default VolunteerForm;

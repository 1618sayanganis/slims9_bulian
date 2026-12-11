import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, Phone, CheckCircle2, ArrowLeft, BookOpen, Clock, Building, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useVisitorAttendance } from "@/hooks/useVisitorAttendance";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

const VisitorAttendancePage = () => {
  const { recordAttendance } = useVisitorAttendance();
  const [visitorName, setVisitorName] = useState("");
  const [visitorPhone, setVisitorPhone] = useState("");
  const [institution, setInstitution] = useState("");
  const [purpose, setPurpose] = useState("Membaca / Berkunjung");
  const [submittedName, setSubmittedName] = useState<string | null>(null);
  const [countdown, setCountdown] = useState(5);

  // Auto reset countdown after submission
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (submittedName) {
      setCountdown(5);
      timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setSubmittedName(null);
            return 5;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [submittedName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!visitorName.trim() || !visitorPhone.trim()) return;

    try {
      await recordAttendance.mutateAsync({
        visitor_name: visitorName,
        visitor_phone: visitorPhone,
        institution: institution || undefined,
        purpose: purpose || undefined,
      });

      setSubmittedName(visitorName);
      setVisitorName("");
      setVisitorPhone("");
      setInstitution("");
      setPurpose("Membaca / Berkunjung");
    } catch (err) {
      console.error(err);
    }
  };

  const handleManualReset = () => {
    setSubmittedName(null);
  };

  const currentDate = format(new Date(), "EEEE, dd MMMM yyyy", { locale: idLocale });

  return (
    <div className="min-h-screen bg-background flex flex-col justify-between">
      <Header />

      <main className="pt-28 pb-16 px-4 md:px-6 flex-1 flex items-center justify-center">
        <div className="w-full max-w-xl mx-auto">
          {/* Brand/Heading */}
          <div className="text-center mb-8">
            <Link
              to="/perpustakaan"
              className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-4 transition-colors"
            >
              <ArrowLeft size={16} />
              Kembali ke Perpustakaan
            </Link>
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/10 mb-4 border border-primary/20 shadow-sm">
              <BookOpen className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold text-foreground tracking-tight">
              Buku Tamu Pengunjung
            </h1>
            <p className="text-sm md:text-base text-muted-foreground mt-2">
              Perpustakaan Ruang Literasi Kaliurang
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1 mt-3 rounded-full bg-secondary/80 text-xs text-muted-foreground border border-border">
              <Clock size={12} />
              {currentDate}
            </div>
          </div>

          {/* Form Card or Thank You Card */}
          <AnimatePresence mode="wait">
            {submittedName ? (
              <motion.div
                key="thank-you"
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="border-primary/40 bg-gradient-to-b from-card via-card to-primary/5 shadow-2xl text-center overflow-hidden relative">
                  <div className="absolute -top-24 -right-24 w-48 h-48 bg-primary/10 rounded-full blur-3xl" />
                  <CardContent className="pt-12 pb-10 px-6 space-y-6">
                    <div className="w-20 h-20 bg-green-500/20 text-green-500 rounded-full flex items-center justify-center mx-auto shadow-inner">
                      <CheckCircle2 className="w-10 h-10" />
                    </div>

                    <div className="space-y-3">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-500/10 text-green-600 text-xs font-semibold">
                        <Sparkles size={14} /> Presensi Berhasil Dicatat
                      </span>
                      <h2 className="text-2xl md:text-3xl font-bold text-foreground leading-snug">
                        Terima Kasih <span className="text-primary">{submittedName}</span> sudah berkunjung ke Perpustakaan Ruang Literasi Kaliurang
                      </h2>
                      <p className="text-muted-foreground text-sm max-w-md mx-auto">
                        Selamat menikmati ruang literasi, membaca buku, dan berkegiatan dengan nyaman!
                      </p>
                    </div>

                    <div className="pt-4 border-t border-border/50 flex flex-col sm:flex-row items-center justify-center gap-3">
                      <Button
                        onClick={handleManualReset}
                        size="lg"
                        className="w-full sm:w-auto px-8"
                      >
                        Pengunjung Selanjutnya ({countdown}s)
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ) : (
              <motion.div
                key="presence-form"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.3 }}
              >
                <Card className="border-border shadow-xl bg-card">
                  <CardHeader className="pb-4">
                    <CardTitle className="text-xl">Presensi Kehadiran</CardTitle>
                    <CardDescription>
                      Pengunjung yang sudah terdaftar anggota maupun umum wajib mengisi daftar hadir sebelum berkegiatan.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-5">
                      <div className="space-y-2">
                        <Label htmlFor="visitor_name" className="flex items-center gap-2">
                          <User size={16} />
                          Nama Lengkap *
                        </Label>
                        <Input
                          id="visitor_name"
                          placeholder="Masukkan nama lengkap"
                          value={visitorName}
                          onChange={(e) => setVisitorName(e.target.value)}
                          required
                          className="h-11"
                          autoFocus
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="visitor_phone" className="flex items-center gap-2">
                          <Phone size={16} />
                          Nomor Telepon / WhatsApp *
                        </Label>
                        <Input
                          id="visitor_phone"
                          type="tel"
                          placeholder="Contoh: 081234567890"
                          value={visitorPhone}
                          onChange={(e) => setVisitorPhone(e.target.value)}
                          required
                          className="h-11"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="institution" className="flex items-center gap-2">
                          <Building size={16} />
                          Instansi / Asal Sekolah / Umum (Opsional)
                        </Label>
                        <Input
                          id="institution"
                          placeholder="Contoh: UGM / SMAN 1 / Umum"
                          value={institution}
                          onChange={(e) => setInstitution(e.target.value)}
                          className="h-11"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="purpose" className="flex items-center gap-2">
                          <BookOpen size={16} />
                          Tujuan Kunjungan
                        </Label>
                        <Input
                          id="purpose"
                          placeholder="Membaca buku / Mengerjakan tugas / Diskusi"
                          value={purpose}
                          onChange={(e) => setPurpose(e.target.value)}
                          className="h-11"
                        />
                      </div>

                      <Button
                        type="submit"
                        size="lg"
                        className="w-full text-base font-semibold py-6 mt-4 shadow-lg shadow-primary/20"
                        disabled={recordAttendance.isPending}
                      >
                        {recordAttendance.isPending ? "Mencatat Kehadiran..." : "Kirim Presensi Hadir"}
                      </Button>
                    </form>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default VisitorAttendancePage;

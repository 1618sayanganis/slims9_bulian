import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  ArrowLeft, Award, TrendingUp, Flame, Book, Users,
  CreditCard, Calendar, CheckCircle, XCircle, Loader2,
  Upload, ExternalLink
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import CheckInButton from "@/components/library/CheckInButton";
import BadgeGallery from "@/components/library/BadgeGallery";
import PointHistory from "@/components/library/PointHistory";
import LeaderboardSection from "@/components/library/LeaderboardSection";
import DigitalMemberCard from "@/components/library/DigitalMemberCard";
import { useMemberByEmail } from "@/hooks/useMembers";
import { useMemberPoints, getLevelProgress, getLevelColor, getLevelLabel } from "@/hooks/useRewards";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { supabase } from "@/integrations/supabase/client";

const MemberDashboardPage = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const { settings } = useSiteSettings();
  const isVolunteerOpen = settings?.volunteer_registration_open !== "false";
  const { data: member, isLoading: memberLoading } = useMemberByEmail(user?.email ?? undefined);
  const { data: points } = useMemberPoints(member?.id);

  // Volunteer form state
  const [volunteerForm, setVolunteerForm] = useState({
    name: "",
    email: user?.email || "",
    whatsapp: "",
  });
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [volunteerRegistered, setVolunteerRegistered] = useState(false);

  if (memberLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 pb-16 flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
        <Footer />
      </div>
    );
  }

  if (!member) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 pb-16 max-w-2xl mx-auto px-6 text-center">
          <div className="p-8 rounded-2xl border border-border bg-card">
            <CreditCard className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h1 className="text-2xl font-bold mb-2">Belum Terdaftar</h1>
            <p className="text-muted-foreground mb-6">
              Anda belum terdaftar sebagai anggota perpustakaan. Daftar terlebih dahulu untuk mengakses dashboard anggota.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/perpustakaan?tab=member">
                <Button>Daftar Anggota</Button>
              </Link>
              <Link to="/auth">
                <Button variant="outline">Login</Button>
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const { progress, nextLevel, pointsToNext } = points
    ? getLevelProgress(points.total_points)
    : { progress: 0, nextLevel: "silver" as const, pointsToNext: 500 };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({ title: "File terlalu besar", description: "Ukuran file maksimal 5MB", variant: "destructive" });
        return;
      }
      setCvFile(file);
    }
  };


  const handleVolunteerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      let cvUrl: string | null = null;
      if (cvFile) {
        const fileExt = cvFile.name.split(".").pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).slice(2)}.${fileExt}`;
        const filePath = `volunteers/${fileName}`;
        const { error: uploadError } = await supabase.storage.from("images").upload(filePath, cvFile);
        if (uploadError) throw uploadError;
        const { data: urlData } = supabase.storage.from("images").getPublicUrl(filePath);
        cvUrl = urlData.publicUrl;
      }

      const { error } = await supabase.from("volunteers" as any).insert({
        name: volunteerForm.name || member.full_name,
        email: volunteerForm.email || member.email,
        whatsapp: volunteerForm.whatsapp,
        member_id: member.member_id,
        cv_url: cvUrl,
      } as any);
      if (error) throw error;

      // Award volunteer badge
      try {
        const { data: existingBadge } = await supabase
          .from("member_badges")
          .select("id")
          .eq("member_id", member.id)
          .eq("badge_code", "volunteer")
          .maybeSingle();

        if (!existingBadge) {
          await supabase.from("member_badges").insert({
            member_id: member.id,
            badge_code: "volunteer",
          });
          // Award bonus points for volunteer badge
          await supabase.rpc("add_points", {
            _member_id: member.id,
            _points: 25,
            _type: "badge_reward" as any,
            _description: "Bonus badge: Volunteer RLK",
          });
        }
      } catch (badgeError) {
        console.error("Badge award error:", badgeError);
      }

      setVolunteerRegistered(true);
      setVolunteerForm({ name: "", email: user?.email || "", whatsapp: "" });
      setCvFile(null);
    } catch (error) {
      console.error(error);
      toast({ title: "Gagal Mendaftar", description: "Terjadi kesalahan. Silakan coba lagi.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="pt-24 pb-16">
        <div className="max-w-5xl mx-auto px-6">
          <Link to="/" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Beranda
          </Link>

          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <h1 className="text-3xl font-bold text-foreground">Dashboard Anggota</h1>
            <p className="text-muted-foreground">Selamat datang, {member.full_name}</p>
          </motion.div>

          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
            {/* Level */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <Card className="h-full">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${points ? getLevelColor(points.level) : "from-amber-600 to-amber-800"} flex items-center justify-center`}>
                      <Award className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Level</p>
                      <p className="font-bold">{points ? getLevelLabel(points.level) : "Bronze"}</p>
                    </div>
                  </div>
                  {nextLevel && (
                    <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Ke {getLevelLabel(nextLevel)}</span>
                        <span>{pointsToNext} poin</span>
                      </div>
                      <Progress value={progress} className="h-1.5" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Points */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card className="h-full">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Total Poin</p>
                      <p className="text-xl font-bold">{points?.total_points?.toLocaleString() || 0}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Streak */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <Card className="h-full">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
                      <Flame className="w-5 h-5 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-xs text-muted-foreground">Streak</p>
                      <p className="text-xl font-bold">{points?.streak_days || 0} hari</p>
                    </div>
                  </div>
                  <CheckInButton memberId={member.id} />
                </CardContent>
              </Card>
            </motion.div>
          </div>

          {/* Tabs */}
          <Tabs defaultValue="card" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-6">
              <TabsTrigger value="card" className="text-xs sm:text-sm">
                <CreditCard className="h-4 w-4 sm:mr-1" />
                <span className="hidden sm:inline">Kartu</span>
              </TabsTrigger>
              <TabsTrigger value="rewards" className="text-xs sm:text-sm">
                <Award className="h-4 w-4 sm:mr-1" />
                <span className="hidden sm:inline">Reward</span>
              </TabsTrigger>
              <TabsTrigger value="leaderboard" className="text-xs sm:text-sm">
                <TrendingUp className="h-4 w-4 sm:mr-1" />
                <span className="hidden sm:inline">Ranking</span>
              </TabsTrigger>
              <TabsTrigger value="volunteer" className="text-xs sm:text-sm">
                <Users className="h-4 w-4 sm:mr-1" />
                <span className="hidden sm:inline">Volunteer</span>
              </TabsTrigger>
            </TabsList>

            {/* Kartu Anggota */}
            <TabsContent value="card">
              <Card>
                <CardHeader>
                  <CardTitle>Kartu Anggota Digital</CardTitle>
                </CardHeader>
                <CardContent>
                  <DigitalMemberCard member={member} />
                </CardContent>
              </Card>
            </TabsContent>

            {/* Reward */}
            <TabsContent value="rewards">
              <div className="space-y-6">
                <BadgeGallery memberId={member.id} />
                <PointHistory memberId={member.id} />
              </div>
            </TabsContent>

            {/* Leaderboard */}
            <TabsContent value="leaderboard">
              <LeaderboardSection currentMemberId={member.id} />
            </TabsContent>

            {/* Volunteer */}
            <TabsContent value="volunteer">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Daftar Volunteer
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    {[
                      { title: "Pengalaman Berharga", desc: "Dapatkan pengalaman berorganisasi dan mengajar" },
                      { title: "Jaringan Luas", desc: "Terhubung dengan komunitas pecinta literasi" },
                      { title: "Sertifikat", desc: "Dapatkan sertifikat pengabdian masyarakat" },
                    ].map((item) => (
                      <div key={item.title} className="p-4 bg-secondary/50 rounded-xl text-center border border-border">
                        <h3 className="font-semibold text-foreground mb-1">{item.title}</h3>
                        <p className="text-sm text-muted-foreground">{item.desc}</p>
                      </div>
                    ))}
                  </div>

                  {volunteerRegistered ? (
                    <div className="text-center py-8 space-y-4">
                      <div className="w-16 h-16 rounded-full bg-green-500/20 flex items-center justify-center mx-auto">
                        <CheckCircle className="w-8 h-8 text-green-500" />
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-foreground">🎉 Selamat!</h3>
                        <p className="text-muted-foreground mt-2">
                          Kamu sudah berhasil mendaftar Volunteer RLK, tunggu konfirmasi selanjutnya dari Email/WA ya.
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-sm px-4 py-1">
                        <Award className="h-4 w-4 mr-1" /> Badge Volunteer RLK +25 poin
                      </Badge>
                    </div>
                  ) : !isVolunteerOpen ? (
                    <div className="text-center py-12 px-4 space-y-4 max-w-lg mx-auto bg-muted/40 rounded-xl border border-dashed border-border">
                      <div className="w-14 h-14 rounded-full bg-muted flex items-center justify-center mx-auto text-muted-foreground">
                        <Users className="w-7 h-7" />
                      </div>
                      <div className="space-y-1">
                        <h3 className="text-lg font-semibold text-foreground">Pendaftaran Volunteer Sedang Ditutup</h3>
                        <p className="text-sm text-muted-foreground">
                          Saat ini kami belum membuka penerimaan volunteer baru. Pantau terus informasi terbaru kami untuk batch selanjutnya!
                        </p>
                      </div>
                    </div>
                  ) : (
                  <form onSubmit={handleVolunteerSubmit} className="space-y-4 max-w-lg">
                    <div>
                      <label className="block text-sm font-medium mb-1">Nama <span className="text-primary">*</span></label>
                      <Input
                        required
                        value={volunteerForm.name}
                        onChange={(e) => setVolunteerForm({ ...volunteerForm, name: e.target.value })}
                        placeholder={member.full_name}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Email <span className="text-primary">*</span></label>
                      <Input
                        type="email"
                        required
                        value={volunteerForm.email}
                        onChange={(e) => setVolunteerForm({ ...volunteerForm, email: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">No. WhatsApp <span className="text-primary">*</span></label>
                      <Input
                        required
                        value={volunteerForm.whatsapp}
                        onChange={(e) => setVolunteerForm({ ...volunteerForm, whatsapp: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">CV <span className="text-primary">*</span></label>
                      <div className="relative">
                        <input type="file" accept=".pdf,.doc,.docx" onChange={handleFileChange} className="hidden" id="cv-upload-dashboard" required />
                        <label
                          htmlFor="cv-upload-dashboard"
                          className="flex items-center justify-center gap-2 w-full p-4 border-2 border-dashed border-border rounded-lg cursor-pointer hover:border-primary transition-colors bg-secondary"
                        >
                          <Upload size={20} className="text-muted-foreground" />
                          <span className="text-sm text-muted-foreground">
                            {cvFile ? cvFile.name : "Upload CV (PDF, DOC, DOCX - max 5MB)"}
                          </span>
                        </label>
                      </div>
                    </div>
                    <div className="p-3 bg-secondary/50 rounded-lg border border-border">
                      <p className="text-xs text-muted-foreground">
                        ID Anggota Anda (<span className="font-mono font-bold text-primary">{member.member_id}</span>) akan otomatis terlampir.
                      </p>
                    </div>
                    <Button type="submit" disabled={isSubmitting || !cvFile} className="w-full">
                      {isSubmitting ? "Mengirim..." : "Daftar Volunteer"}
                    </Button>
                  </form>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default MemberDashboardPage;

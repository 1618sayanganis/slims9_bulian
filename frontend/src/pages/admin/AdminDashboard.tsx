import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Building2,
  BookOpen,
  Users,
  Calendar,
  MessageSquare,
  TrendingUp,
  Eye,
  LogOut,
  Book,
  Gift,
  CreditCard,
  Shield,
  CalendarDays,
  Award,
  RefreshCw,
  FileText,
  UserCheck,
  Building
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useFacilities } from "@/hooks/useFacilities";
import { usePrograms } from "@/hooks/usePrograms";
import { useBooks } from "@/hooks/useBooks";
import { useMembers } from "@/hooks/useMembers";
import { useAuth } from "@/contexts/AuthContext";
import { useSyncArticles, useArticles } from "@/hooks/useArticles";
import { useEvents } from "@/hooks/useEvents";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AdminTutorialWizard, TUTORIAL_STORAGE_KEY } from "@/components/admin/AdminTutorialWizard";
import { HelpCircle } from "lucide-react";
import { useState } from "react";

const AdminDashboard = () => {
  const { data: facilities } = useFacilities();
  const { data: programs } = usePrograms();
  const { totalBooks } = useBooks();
  const { members } = useMembers();
  const { user, signOut } = useAuth();
  const { data: articles } = useArticles();
  const { data: events } = useEvents();
  const { mutate: syncArticles, isPending: isSyncing } = useSyncArticles();
  const [showTutorial, setShowTutorial] = useState(false);

  const stats = [
    {
      title: "Total Fasilitas",
      value: facilities?.length || 0,
      icon: Building2,
      href: "/admin/fasilitas",
      color: "bg-blue-500/10 text-blue-500",
      tutorialId: "stat-fasilitas",
    },
    {
      title: "Total Program",
      value: programs?.length || 0,
      icon: BookOpen,
      href: "/admin/program",
      color: "bg-green-500/10 text-green-500",
      tutorialId: "stat-program",
    },
    {
      title: "Koleksi Buku",
      value: totalBooks || 0,
      icon: Book,
      href: "/admin/buku",
      color: "bg-purple-500/10 text-purple-500",
      tutorialId: "stat-buku",
    },
    {
      title: "Total Anggota",
      value: members?.length || 0,
      icon: CreditCard,
      href: "/admin/anggota",
      color: "bg-orange-500/10 text-orange-500",
      tutorialId: "stat-anggota",
    },
  ];

  const quickActions = [
    { to: "/admin/fasilitas", icon: Building2, iconColor: "text-blue-500", bgColor: "bg-blue-500/10", title: "Kelola Fasilitas", desc: "Tambah, edit, atau hapus fasilitas", tutorialId: "action-fasilitas" },
    { to: "/admin/program", icon: BookOpen, iconColor: "text-green-500", bgColor: "bg-green-500/10", title: "Kelola Program", desc: "Tambah, edit, atau hapus program", tutorialId: "action-program" },
    { to: "/admin/buku", icon: Book, iconColor: "text-purple-500", bgColor: "bg-purple-500/10", title: "Kelola Buku", desc: "Kelola koleksi dan import buku", tutorialId: "action-buku" },
    { to: "/admin/penulis", icon: UserCheck, iconColor: "text-indigo-500", bgColor: "bg-indigo-500/10", title: "Kelola Penulis", desc: "Master file penulis (SLiMS)", tutorialId: "action-penulis" },
    { to: "/admin/penerbit", icon: Building, iconColor: "text-emerald-500", bgColor: "bg-emerald-500/10", title: "Kelola Penerbit", desc: "Master file penerbit (SLiMS)", tutorialId: "action-penerbit" },
    { to: "/admin/subyek", icon: FileText, iconColor: "text-cyan-500", bgColor: "bg-cyan-500/10", title: "Kelola Subyek", desc: "Master file subyek/topik (SLiMS)", tutorialId: "action-subyek" },
    { to: "/admin/sirkulasi", icon: RefreshCw, iconColor: "text-red-500", bgColor: "bg-red-500/10", title: "Sirkulasi SLiMS", desc: "Peminjaman dan pengembalian", tutorialId: "action-sirkulasi" },
    { to: "/admin/anggota", icon: CreditCard, iconColor: "text-orange-500", bgColor: "bg-orange-500/10", title: "Kelola Anggota & Volunteer", desc: "Kelola anggota perpustakaan dan pendaftaran volunteer", tutorialId: "action-anggota" },
    { to: "/admin/booking", icon: CalendarDays, iconColor: "text-primary", bgColor: "bg-primary/10", title: "Kelola Booking", desc: "Setujui atau tolak permintaan booking fasilitas", tutorialId: "action-booking" },
    { to: "/admin/roles", icon: Shield, iconColor: "text-destructive", bgColor: "bg-destructive/10", title: "Manajemen Akses", desc: "Kelola role Super Admin, Admin, Operator", tutorialId: "action-roles" },
    { to: "/admin/rewards", icon: Award, iconColor: "text-yellow-500", bgColor: "bg-yellow-500/10", title: "Kelola Reward", desc: "Kelola poin, badge, dan leaderboard anggota", tutorialId: "action-rewards" },
    { to: "/admin/artikel", icon: FileText, iconColor: "text-teal-500", bgColor: "bg-teal-500/10", title: "Kelola Artikel", desc: `${articles?.length || 0} artikel tersedia`, tutorialId: "action-artikel" },
    { to: "/admin/event", icon: CalendarDays, iconColor: "text-pink-500", bgColor: "bg-pink-500/10", title: "Kelola Event", desc: `${events?.length || 0} event tersedia`, tutorialId: "action-event" },
    { to: "/admin/donasi-buku", icon: Gift, iconColor: "text-amber-500", bgColor: "bg-amber-500/10", title: "Kelola Donasi Buku", desc: "Kelola pengajuan donasi buku", tutorialId: "action-donasi" },
    { to: "/admin/feedback", icon: MessageSquare, iconColor: "text-rose-500", bgColor: "bg-rose-500/10", title: "Kritik & Saran", desc: "Kelola masukan dari pengunjung", tutorialId: "action-feedback" },
    { to: "/admin/pengaturan", icon: Eye, iconColor: "text-muted-foreground", bgColor: "bg-muted", title: "Pengaturan", desc: "Konfigurasi website", tutorialId: "action-pengaturan" },
    { to: "/", icon: Eye, iconColor: "text-muted-foreground", bgColor: "bg-muted", title: "Lihat Website", desc: "Preview halaman publik", tutorialId: "action-lihat" },
  ];

  return (
    <div className="min-h-screen bg-muted/30">
      <Header />

      <main className="pt-24 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8 flex items-start justify-between"
          >
            <div>
              <h1 className="text-3xl font-bold text-foreground">Dashboard Admin</h1>
              <p className="text-muted-foreground mt-1">
                Selamat datang, {user?.email}
              </p>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowTutorial(true)} className="gap-2">
                <HelpCircle size={18} />
                Tutorial
              </Button>
              <Button variant="outline" onClick={signOut} className="gap-2">
                <LogOut size={18} />
                Keluar
              </Button>
            </div>
          </motion.div>

          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                data-tutorial={stat.tutorialId}
              >
                {stat.href ? (
                  <Link to={stat.href}>
                    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
                      <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium text-muted-foreground">
                          {stat.title}
                        </CardTitle>
                        <div className={`p-2 rounded-lg ${stat.color}`}>
                          <stat.icon className="h-4 w-4" />
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="text-3xl font-bold">{stat.value}</div>
                      </CardContent>
                    </Card>
                  </Link>
                ) : (
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        {stat.title}
                      </CardTitle>
                      <div className={`p-2 rounded-lg ${stat.color}`}>
                        <stat.icon className="h-4 w-4" />
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="text-3xl font-bold">{stat.value}</div>
                    </CardContent>
                  </Card>
                )}
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Quick Actions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Aksi Cepat</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-4">
                    {quickActions.map((action) => (
                      <Link
                        key={action.tutorialId}
                        to={action.to}
                        data-tutorial={action.tutorialId}
                        className="flex items-center gap-4 p-4 rounded-lg border border-border hover:bg-muted/50 transition-colors"
                      >
                        <div className={`p-3 rounded-lg ${action.bgColor}`}>
                          <action.icon className={`h-6 w-6 ${action.iconColor}`} />
                        </div>
                        <div>
                          <h3 className="font-semibold">{action.title}</h3>
                          <p className="text-sm text-muted-foreground">{action.desc}</p>
                        </div>
                      </Link>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-lg">Informasi</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">
                    Dashboard admin sekarang terhubung ke database. Anda dapat mengelola fasilitas dan program secara dinamis.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Data yang Anda tambahkan akan langsung tersimpan dan tampil di halaman publik.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </main>

      <AdminTutorialWizard
        forceShow={showTutorial}
        onClose={() => setShowTutorial(false)}
      />
      <Footer />
    </div>
  );
};

export default AdminDashboard;

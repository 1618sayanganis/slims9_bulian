import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Users, Calendar, Trophy, Download, Trash2, ArrowLeft, Search, Filter, Sparkles, TrendingUp, Clock } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useVisitorAttendance, VisitorPresence } from "@/hooks/useVisitorAttendance";
import { exportToCSV } from "@/lib/exportUtils";
import { format, isToday, isThisWeek, isThisMonth, isThisYear, parseISO } from "date-fns";
import { id as idLocale } from "date-fns/locale";

const AdminVisitorStats = () => {
  const { visitors, isLoading, deleteAttendance } = useVisitorAttendance();
  const [searchQuery, setSearchQuery] = useState("");
  const [timeFilter, setTimeFilter] = useState<"today" | "week" | "month" | "year" | "all">("all");

  // Filter visitors by search & time range
  const filteredVisitors = useMemo(() => {
    return visitors.filter((v) => {
      const matchSearch =
        v.visitor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        v.visitor_phone.includes(searchQuery) ||
        (v.institution && v.institution.toLowerCase().includes(searchQuery.toLowerCase())) ||
        (v.purpose && v.purpose.toLowerCase().includes(searchQuery.toLowerCase()));

      if (!matchSearch) return false;

      const date = parseISO(v.created_at || v.visit_date);
      if (timeFilter === "today") return isToday(date);
      if (timeFilter === "week") return isThisWeek(date, { weekStartsOn: 1 });
      if (timeFilter === "month") return isThisMonth(date);
      if (timeFilter === "year") return isThisYear(date);
      return true;
    });
  }, [visitors, searchQuery, timeFilter]);

  // Statistics counters
  const stats = useMemo(() => {
    let todayCount = 0;
    let weekCount = 0;
    let monthCount = 0;
    let yearCount = 0;

    visitors.forEach((v) => {
      const date = parseISO(v.created_at || v.visit_date);
      if (isToday(date)) todayCount++;
      if (isThisWeek(date, { weekStartsOn: 1 })) weekCount++;
      if (isThisMonth(date)) monthCount++;
      if (isThisYear(date)) yearCount++;
    });

    return {
      today: todayCount,
      week: weekCount,
      month: monthCount,
      year: yearCount,
      total: visitors.length,
    };
  }, [visitors]);

  // Top visitors (Leaderboard: Pengunjung Tersering)
  const topVisitorsWeekly = useMemo(() => {
    const counts: Record<string, { name: string; phone: string; count: number; lastVisit: string }> = {};
    visitors.forEach((v) => {
      const date = parseISO(v.created_at || v.visit_date);
      if (isThisWeek(date, { weekStartsOn: 1 })) {
        const key = `${v.visitor_name}_${v.visitor_phone}`;
        if (!counts[key]) {
          counts[key] = { name: v.visitor_name, phone: v.visitor_phone, count: 0, lastVisit: v.created_at };
        }
        counts[key].count += 1;
      }
    });
    return Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 10);
  }, [visitors]);

  const topVisitorsMonthly = useMemo(() => {
    const counts: Record<string, { name: string; phone: string; count: number; lastVisit: string }> = {};
    visitors.forEach((v) => {
      const date = parseISO(v.created_at || v.visit_date);
      if (isThisMonth(date)) {
        const key = `${v.visitor_name}_${v.visitor_phone}`;
        if (!counts[key]) {
          counts[key] = { name: v.visitor_name, phone: v.visitor_phone, count: 0, lastVisit: v.created_at };
        }
        counts[key].count += 1;
      }
    });
    return Object.values(counts).sort((a, b) => b.count - a.count).slice(0, 10);
  }, [visitors]);

  const handleExport = () => {
    const exportData = filteredVisitors.map((v, i) => ({
      No: i + 1,
      Nama_Pengunjung: v.visitor_name,
      No_Telepon: v.visitor_phone,
      Instansi: v.institution || "-",
      Tujuan: v.purpose || "-",
      Tanggal_Kunjungan: format(parseISO(v.created_at || v.visit_date), "dd/MM/yyyy HH:mm"),
    }));
    exportToCSV(exportData, `rekap_pengunjung_${timeFilter}`);
  };

  return (
    <div className="min-h-screen bg-muted/30">
      <Header />

      <main className="pt-24 pb-16 px-6">
        <div className="max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground mb-2 inline-flex items-center gap-1">
                <ArrowLeft size={16} /> Kembali ke Dashboard
              </Link>
              <h1 className="text-3xl font-bold text-foreground">Rekap & Statistik Pengunjung</h1>
              <p className="text-muted-foreground">Monitoring presensi kehadiran, frekuensi pengunjung, dan top pengunjung perpustakaan</p>
            </div>
            <div className="flex items-center gap-3">
              <Button onClick={handleExport} variant="outline" className="gap-2">
                <Download size={16} />
                Ekspor CSV
              </Button>
              <Link to="/presensi" target="_blank">
                <Button className="gap-2">
                  <Users size={16} />
                  Buka Form Presensi
                </Button>
              </Link>
            </div>
          </div>

          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card className={timeFilter === "today" ? "ring-2 ring-primary" : ""}>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Hari Ini</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 flex items-center justify-between">
                <div className="text-2xl font-bold text-foreground">{stats.today}</div>
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500"><Clock size={18} /></div>
              </CardContent>
            </Card>

            <Card className={timeFilter === "week" ? "ring-2 ring-primary" : ""}>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Minggu Ini</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 flex items-center justify-between">
                <div className="text-2xl font-bold text-foreground">{stats.week}</div>
                <div className="p-2 rounded-lg bg-green-500/10 text-green-500"><Calendar size={18} /></div>
              </CardContent>
            </Card>

            <Card className={timeFilter === "month" ? "ring-2 ring-primary" : ""}>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Bulan Ini</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 flex items-center justify-between">
                <div className="text-2xl font-bold text-foreground">{stats.month}</div>
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500"><TrendingUp size={18} /></div>
              </CardContent>
            </Card>

            <Card className={timeFilter === "year" ? "ring-2 ring-primary" : ""}>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Tahun Ini</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 flex items-center justify-between">
                <div className="text-2xl font-bold text-foreground">{stats.year}</div>
                <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500"><Sparkles size={18} /></div>
              </CardContent>
            </Card>

            <Card className={timeFilter === "all" ? "ring-2 ring-primary" : ""}>
              <CardHeader className="p-4 pb-2">
                <CardTitle className="text-xs font-medium text-muted-foreground uppercase">Keseluruhan</CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0 flex items-center justify-between">
                <div className="text-2xl font-bold text-foreground">{stats.total}</div>
                <div className="p-2 rounded-lg bg-rose-500/10 text-rose-500"><Users size={18} /></div>
              </CardContent>
            </Card>
          </div>

          {/* Top Visitors / Leaderboard Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Trophy className="text-amber-500 h-5 w-5" />
                  Pengunjung Tersering (Minggu Ini)
                </CardTitle>
                <CardDescription>Nama dan jumlah kunjungan paling sering dalam pekan berjalan</CardDescription>
              </CardHeader>
              <CardContent>
                {topVisitorsWeekly.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">Belum ada data kunjungan minggu ini</p>
                ) : (
                  <div className="space-y-3">
                    {topVisitorsWeekly.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-secondary/40 border border-border">
                        <div className="flex items-center gap-3">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            idx === 0 ? "bg-amber-500 text-white" : idx === 1 ? "bg-slate-400 text-white" : idx === 2 ? "bg-amber-700 text-white" : "bg-muted text-muted-foreground"
                          }`}>
                            {idx + 1}
                          </span>
                          <div>
                            <p className="font-semibold text-sm text-foreground">{item.name}</p>
                            <p className="text-xs text-muted-foreground">{item.phone}</p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="font-bold">
                          {item.count}x Kunjungan
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Trophy className="text-purple-500 h-5 w-5" />
                  Pengunjung Tersering (Bulan Ini)
                </CardTitle>
                <CardDescription>Nama dan jumlah kunjungan paling sering dalam bulan berjalan</CardDescription>
              </CardHeader>
              <CardContent>
                {topVisitorsMonthly.length === 0 ? (
                  <p className="text-sm text-muted-foreground py-4 text-center">Belum ada data kunjungan bulan ini</p>
                ) : (
                  <div className="space-y-3">
                    {topVisitorsMonthly.map((item, idx) => (
                      <div key={idx} className="flex items-center justify-between p-3 rounded-lg bg-secondary/40 border border-border">
                        <div className="flex items-center gap-3">
                          <span className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${
                            idx === 0 ? "bg-amber-500 text-white" : idx === 1 ? "bg-slate-400 text-white" : idx === 2 ? "bg-amber-700 text-white" : "bg-muted text-muted-foreground"
                          }`}>
                            {idx + 1}
                          </span>
                          <div>
                            <p className="font-semibold text-sm text-foreground">{item.name}</p>
                            <p className="text-xs text-muted-foreground">{item.phone}</p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="font-bold">
                          {item.count}x Kunjungan
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Visitor List with Filters */}
          <Card>
            <CardHeader className="pb-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <CardTitle>Daftar Riwayat Presensi</CardTitle>
                  <CardDescription>Menampilkan log presensi pengunjung yang hadir</CardDescription>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Tabs value={timeFilter} onValueChange={(val: any) => setTimeFilter(val)}>
                    <TabsList>
                      <TabsTrigger value="all">Semua</TabsTrigger>
                      <TabsTrigger value="today">Hari Ini</TabsTrigger>
                      <TabsTrigger value="week">Minggu Ini</TabsTrigger>
                      <TabsTrigger value="month">Bulan Ini</TabsTrigger>
                      <TabsTrigger value="year">Tahun Ini</TabsTrigger>
                    </TabsList>
                  </Tabs>
                </div>
              </div>
              <div className="relative mt-4">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                <Input
                  placeholder="Cari nama pengunjung, telepon, instansi, atau tujuan..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="py-8 text-center text-muted-foreground">Memuat data pengunjung...</div>
              ) : filteredVisitors.length === 0 ? (
                <div className="py-12 text-center text-muted-foreground">Tidak ada data presensi yang sesuai.</div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-12">No</TableHead>
                        <TableHead>Nama Pengunjung</TableHead>
                        <TableHead>No. Telepon</TableHead>
                        <TableHead>Instansi</TableHead>
                        <TableHead>Tujuan</TableHead>
                        <TableHead>Waktu Hadir</TableHead>
                        <TableHead className="text-right">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredVisitors.map((item, idx) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium text-muted-foreground">{idx + 1}</TableCell>
                          <TableCell className="font-semibold text-foreground">{item.visitor_name}</TableCell>
                          <TableCell>{item.visitor_phone}</TableCell>
                          <TableCell>{item.institution || "-"}</TableCell>
                          <TableCell>{item.purpose || "-"}</TableCell>
                          <TableCell className="text-muted-foreground text-sm">
                            {format(parseISO(item.created_at || item.visit_date), "dd MMM yyyy HH:mm", { locale: idLocale })}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => deleteAttendance.mutate(item.id)}
                              className="text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AdminVisitorStats;

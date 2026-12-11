import { motion } from "framer-motion";
import { Book, Users, TrendingUp, Baby, BookOpen } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useBooks } from "@/hooks/useBooks";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const ADULT_COLORS = ["hsl(222, 60%, 40%)", "hsl(222, 50%, 50%)", "hsl(222, 40%, 60%)", "hsl(222, 30%, 70%)", "hsl(222, 25%, 80%)"];
const KIDS_COLORS = ["hsl(340, 82%, 60%)", "hsl(24, 95%, 60%)", "hsl(48, 95%, 55%)", "hsl(160, 70%, 50%)", "hsl(280, 70%, 65%)"];

type BookLike = { category: string; stock: number; title: string };

const buildCategoryData = (books: BookLike[], stripPrefix?: string) => {
  const map = books.reduce((acc: Record<string, number>, b) => {
    const key = (stripPrefix ? b.category?.replace(stripPrefix, "").trim() : b.category) || "Lainnya";
    acc[key] = (acc[key] || 0) + b.stock;
    return acc;
  }, {});
  return Object.entries(map)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 5);
};

const LibraryStats = () => {
  const { books } = useBooks({ pageSize: 1000 });

  const { data: memberStats } = useQuery({
    queryKey: ["member-stats"],
    queryFn: async () => {
      const { data: statsRow } = await supabase.rpc("get_member_stats").maybeSingle();
      const totalMembers = Number(statsRow?.total_members ?? 0);
      const activeMembers = Number(statsRow?.active_members ?? 0);
      const monthlyMembers = (statsRow?.recent_joins ?? []).map((joined_at: string) => ({ joined_at }));

      const monthlyData: Record<string, number> = {};
      const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Ags", "Sep", "Okt", "Nov", "Des"];
      monthlyMembers?.forEach((m) => {
        const key = months[new Date(m.joined_at).getMonth()];
        monthlyData[key] = (monthlyData[key] || 0) + 1;
      });
      const trendData = Object.entries(monthlyData).map(([month, count]) => ({ month, anggota: count }));

      return { total: totalMembers || 0, active: activeMembers || 0, trendData };
    },
  });

  // Split books into adult vs children
  const childrenBooks = books.filter((b) => b.category?.startsWith("Anak"));
  const adultBooks = books.filter((b) => !b.category?.startsWith("Anak"));

  const adultTotal = adultBooks.reduce((acc, b) => acc + b.stock, 0);
  const childrenTotal = childrenBooks.reduce((acc, b) => acc + b.stock, 0);

  const adultPie = buildCategoryData(adultBooks);
  const childrenPie = buildCategoryData(childrenBooks, "Anak -");

  // Comparison bar
  const comparisonData = [
    { name: "Perpus Umum", buku: adultTotal, judul: adultBooks.length },
    { name: "Perpus Anak", buku: childrenTotal, judul: childrenBooks.length },
  ];

  const adultTopBooks = adultBooks.slice(0, 5);
  const childrenTopBooks = childrenBooks.slice(0, 5);

  const tooltipStyle = {
    backgroundColor: "hsl(var(--card))",
    border: "1px solid hsl(var(--border))",
    borderRadius: "8px",
  };

  return (
    <div className="space-y-8">
      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-gradient-to-br from-primary/20 to-primary/5">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-primary/20 rounded-full">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Buku Umum</p>
                  <p className="text-2xl font-bold">{adultTotal.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-gradient-to-br from-pink-500/20 to-pink-500/5">
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-pink-500/20 rounded-full">
                  <Baby className="h-6 w-6 text-pink-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Buku Anak</p>
                  <p className="text-2xl font-bold">{childrenTotal.toLocaleString()}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-muted rounded-full">
                  <Users className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Anggota</p>
                  <p className="text-2xl font-bold">{memberStats?.total.toLocaleString() || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-muted rounded-full">
                  <TrendingUp className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Anggota Aktif</p>
                  <p className="text-2xl font-bold">{memberStats?.active.toLocaleString() || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Comparison Chart */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Perbandingan Perpustakaan Umum vs Anak</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend />
                  <Bar dataKey="buku" name="Eksemplar" fill="hsl(222, 60%, 40%)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="judul" name="Judul" fill="hsl(340, 82%, 60%)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Perpustakaan Umum Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold">Perpustakaan Umum</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Distribusi Kategori</CardTitle>
            </CardHeader>
            <CardContent>
              {adultPie.length > 0 ? (
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={adultPie} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={2}
                        dataKey="value" label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`} labelLine={false}>
                        {adultPie.map((_, i) => <Cell key={i} fill={ADULT_COLORS[i % ADULT_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : <p className="text-center text-muted-foreground py-8">Belum ada data</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Koleksi Unggulan</CardTitle>
            </CardHeader>
            <CardContent>
              {adultTopBooks.length > 0 ? (
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={adultTopBooks.map((b) => ({
                      name: b.title.length > 18 ? b.title.slice(0, 18) + "…" : b.title,
                      stok: b.stock, fullName: b.title,
                    }))} layout="vertical" margin={{ left: 10 }}>
                      <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={11} width={110} />
                      <Tooltip contentStyle={tooltipStyle}
                        formatter={(v: number, _n, p: any) => [`${v} eks`, p.payload.fullName]} />
                      <Bar dataKey="stok" fill="hsl(222, 60%, 40%)" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : <p className="text-center text-muted-foreground py-8">Belum ada koleksi</p>}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Perpustakaan Anak Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Baby className="h-5 w-5 text-pink-500" />
          <h2 className="text-xl font-bold">Perpustakaan Anak</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Distribusi Kategori</CardTitle>
            </CardHeader>
            <CardContent>
              {childrenPie.length > 0 ? (
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={childrenPie} cx="50%" cy="50%" innerRadius={55} outerRadius={95} paddingAngle={2}
                        dataKey="value" label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`} labelLine={false}>
                        {childrenPie.map((_, i) => <Cell key={i} fill={KIDS_COLORS[i % KIDS_COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={tooltipStyle} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              ) : <p className="text-center text-muted-foreground py-8">Belum ada data</p>}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Koleksi Unggulan</CardTitle>
            </CardHeader>
            <CardContent>
              {childrenTopBooks.length > 0 ? (
                <div className="h-[250px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={childrenTopBooks.map((b) => ({
                      name: b.title.length > 18 ? b.title.slice(0, 18) + "…" : b.title,
                      stok: b.stock, fullName: b.title,
                    }))} layout="vertical" margin={{ left: 10 }}>
                      <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                      <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={11} width={110} />
                      <Tooltip contentStyle={tooltipStyle}
                        formatter={(v: number, _n, p: any) => [`${v} eks`, p.payload.fullName]} />
                      <Bar dataKey="stok" fill="hsl(340, 82%, 60%)" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : <p className="text-center text-muted-foreground py-8">Belum ada koleksi</p>}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Member Trend */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Tren Anggota Baru (6 Bulan)</CardTitle>
          </CardHeader>
          <CardContent>
            {memberStats?.trendData && memberStats.trendData.length > 0 ? (
              <div className="h-[250px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={memberStats.trendData}>
                    <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <Tooltip contentStyle={tooltipStyle} />
                    <Bar dataKey="anggota" fill="hsl(24, 95%, 53%)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : <p className="text-center text-muted-foreground py-8">Belum ada data tren</p>}
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default LibraryStats;

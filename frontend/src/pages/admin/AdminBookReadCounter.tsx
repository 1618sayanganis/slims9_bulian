import { useState, useRef, useMemo } from "react";
import { motion } from "framer-motion";
import {
  BookOpen, ScanLine, Clock, TrendingUp, BarChart2, ArrowLeft,
  Search, Trash2, RefreshCw, Trophy
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useInLibraryReads } from "@/hooks/useInLibraryReads";
import { useAllBooks } from "@/hooks/useBooks";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

const AdminBookReadCounter = () => {
  const { reads, isLoading, recordRead, deleteRead } = useInLibraryReads();
  const { data: allBooks = [] } = useAllBooks();

  const [barcodeInput, setBarcodeInput] = useState("");
  const [statusMessage, setStatusMessage] = useState<{text: string; type: "success" | "error" | "info"} | null>(null);
  const [filterPeriod, setFilterPeriod] = useState<"today" | "week" | "month" | "all">("today");
  const barcodeRef = useRef<HTMLInputElement>(null);

  const booksByItemCode = useMemo(() => {
    const map: Record<string, { title: string; author: string; id: string }> = {};
    for (const b of allBooks) {
      if (b.item_code) map[b.item_code] = { title: b.title, author: b.author, id: b.id };
      map[b.id] = { title: b.title, author: b.author, id: b.id };
    }
    return map;
  }, [allBooks]);

  const filteredReads = useMemo(() => {
    const now = new Date();
    return reads.filter((r) => {
      const readDate = new Date(r.read_date);
      if (filterPeriod === "today") return r.read_date === new Date().toISOString().split("T")[0];
      if (filterPeriod === "week") {
        const weekAgo = new Date(now);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return readDate >= weekAgo;
      }
      if (filterPeriod === "month") {
        const monthAgo = new Date(now);
        monthAgo.setDate(monthAgo.getDate() - 30);
        return readDate >= monthAgo;
      }
      return true;
    });
  }, [reads, filterPeriod]);

  const topBooks = useMemo(() => {
    const counter: Record<string, { title: string; author: string; count: number }> = {};
    for (const r of filteredReads) {
      const key = r.book_id;
      const book = booksByItemCode[r.item_code || ""] || booksByItemCode[r.book_id];
      if (!counter[key]) {
        counter[key] = { title: book?.title || r.item_code || r.book_id, author: book?.author || "", count: 0 };
      }
      counter[key].count++;
    }
    return Object.entries(counter)
      .sort(([, a], [, b]) => b.count - a.count)
      .slice(0, 10);
  }, [filteredReads, booksByItemCode]);

  const handleScan = async (e: React.FormEvent) => {
    e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;

    const book = booksByItemCode[code];
    if (!book) {
      setStatusMessage({ text: `Buku dengan kode "${code}" tidak ditemukan.`, type: "error" });
      setBarcodeInput("");
      barcodeRef.current?.focus();
      setTimeout(() => setStatusMessage(null), 3000);
      return;
    }

    try {
      await recordRead.mutateAsync({ book_id: book.id, item_code: code });
      setStatusMessage({ text: `✓ "${book.title}" — berhasil dicatat.`, type: "success" });
    } catch {
      setStatusMessage({ text: "Gagal mencatat baca buku.", type: "error" });
    }
    setBarcodeInput("");
    barcodeRef.current?.focus();
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const periodLabels: Record<string, string> = { today: "Hari Ini", week: "7 Hari", month: "30 Hari", all: "Semua" };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground mb-2 inline-flex items-center gap-1">
              <ArrowLeft size={14} /> Kembali ke Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-foreground">Pencatatan Buku Dibaca</h1>
            <p className="text-muted-foreground">Scan barcode buku yang dibaca di tempat</p>
          </div>
          <div className="flex gap-2">
            {(["today", "week", "month", "all"] as const).map((p) => (
              <Button
                key={p}
                variant={filterPeriod === p ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterPeriod(p)}
              >
                {periodLabels[p]}
              </Button>
            ))}
          </div>
        </div>

        {/* Scan Form */}
        <Card className="mb-6 border-primary/30 bg-primary/5">
          <CardContent className="pt-6">
            <form onSubmit={handleScan} className="flex gap-3">
              <div className="relative flex-1">
                <ScanLine className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                <Input
                  ref={barcodeRef}
                  placeholder="Scan / ketik kode barcode buku..."
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  className="pl-10 h-12 text-base"
                  autoFocus
                  autoComplete="off"
                />
              </div>
              <Button type="submit" size="lg" disabled={recordRead.isPending}>
                <BookOpen className="mr-2 h-4 w-4" />
                Catat
              </Button>
            </form>
            {statusMessage && (
              <motion.p
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-3 text-sm font-medium ${
                  statusMessage.type === "success" ? "text-green-600" :
                  statusMessage.type === "error" ? "text-destructive" : "text-muted-foreground"
                }`}
              >
                {statusMessage.text}
              </motion.p>
            )}
          </CardContent>
        </Card>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <BookOpen className="h-8 w-8 text-primary shrink-0" />
              <div>
                <p className="text-2xl font-bold">{reads.filter(r => r.read_date === new Date().toISOString().split("T")[0]).length}</p>
                <p className="text-xs text-muted-foreground">Buku dibaca hari ini</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <TrendingUp className="h-8 w-8 text-green-500 shrink-0" />
              <div>
                <p className="text-2xl font-bold">{filteredReads.length}</p>
                <p className="text-xs text-muted-foreground">Total ({periodLabels[filterPeriod]})</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <BarChart2 className="h-8 w-8 text-blue-500 shrink-0" />
              <div>
                <p className="text-2xl font-bold">{topBooks.length}</p>
                <p className="text-xs text-muted-foreground">Judul unik dibaca</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center gap-3">
              <Trophy className="h-8 w-8 text-yellow-500 shrink-0" />
              <div>
                <p className="text-sm font-semibold truncate">{topBooks[0]?.[1].title || "-"}</p>
                <p className="text-xs text-muted-foreground">Terpopuler</p>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Top Books */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Buku Paling Sering Dibaca ({periodLabels[filterPeriod]})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {topBooks.length === 0 ? (
                <p className="text-muted-foreground text-sm text-center py-8">Belum ada data</p>
              ) : (
                <div className="space-y-2">
                  {topBooks.map(([, book], index) => (
                    <div key={index} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted/50">
                      <span className={`w-7 h-7 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                        index === 0 ? "bg-yellow-500/20 text-yellow-600" :
                        index === 1 ? "bg-slate-400/20 text-slate-600" :
                        index === 2 ? "bg-orange-500/20 text-orange-600" : "bg-muted text-muted-foreground"
                      }`}>
                        {index + 1}
                      </span>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{book.title}</p>
                        <p className="text-xs text-muted-foreground truncate">{book.author}</p>
                      </div>
                      <Badge variant="secondary">{book.count}×</Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Reads */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Clock className="h-5 w-5 text-primary" />
                Log Baca Terkini
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-2">
                  {[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-muted rounded animate-pulse" />)}
                </div>
              ) : filteredReads.length === 0 ? (
                <p className="text-muted-foreground text-sm text-center py-8">Belum ada data</p>
              ) : (
                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {filteredReads.slice(0, 30).map((r) => {
                    const book = booksByItemCode[r.item_code || ""] || booksByItemCode[r.book_id];
                    return (
                      <div key={r.id} className="flex items-center justify-between gap-2 p-2 rounded-lg hover:bg-muted/50">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm truncate">{book?.title || r.item_code || r.book_id}</p>
                          <p className="text-xs text-muted-foreground">
                            {format(new Date(r.read_at), "HH:mm", { locale: idLocale })} — {r.item_code}
                          </p>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-7 w-7 p-0 text-destructive hover:text-destructive"
                          onClick={() => deleteRead.mutate(r.id)}
                        >
                          <Trash2 size={13} />
                        </Button>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default AdminBookReadCounter;

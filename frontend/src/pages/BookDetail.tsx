import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  Book as BookIcon, 
  User, 
  Calendar, 
  Building, 
  ArrowLeft, 
  Bookmark,
  Hash,
  Package,
  FileText
} from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useBook } from "@/hooks/useBooks";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MessageSquare, Send } from "lucide-react";

const BookDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { data: book, isLoading, error } = useBook(id || "");
  const [borrowDialogOpen, setBorrowDialogOpen] = useState(false);
  const [borrowForm, setBorrowForm] = useState({
    borrowerName: "",
    memberNumber: "",
    whatsapp: "",
    durationDays: "14",
    notes: "",
  });

  const handleBorrowSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!book) return;

    const waAdmin = "6282230920864";
    const waText = encodeURIComponent(
      `*Halo Admin Ruang Literasi Kaliurang, saya ingin mengajukan Peminjaman Buku:*\n\n` +
      `📚 *Judul Buku:* ${book.title}\n` +
      `✍️ *Penulis:* ${book.author || "-"}\n` +
      (book.isbn ? `🔢 *ISBN:* ${book.isbn}\n` : "") +
      `\n👤 *Nama Peminjam:* ${borrowForm.borrowerName}\n` +
      (borrowForm.memberNumber ? `🪪 *No. Anggota:* ${borrowForm.memberNumber}\n` : "") +
      `📱 *No. WhatsApp:* ${borrowForm.whatsapp}\n` +
      `⏱️ *Durasi Peminjaman:* ${borrowForm.durationDays} hari\n` +
      (borrowForm.notes ? `💬 *Catatan:* ${borrowForm.notes}\n` : "") +
      `\nMohon informasi ketersediaan fisik buku dan jadwal pengambilan. Terima kasih!`
    );

    toast({
      title: "Mengarahkan ke WhatsApp",
      description: "Permintaan peminjaman buku sedang diteruskan ke petugas perpustakaan...",
    });

    window.open(`https://wa.me/${waAdmin}?text=${waText}`, "_blank");
    setBorrowDialogOpen(false);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 pb-16 max-w-5xl mx-auto px-6">
          <Skeleton className="h-8 w-32 mb-8" />
          <div className="grid md:grid-cols-[300px_1fr] gap-8">
            <Skeleton className="aspect-[3/4] rounded-lg" />
            <div className="space-y-4">
              <Skeleton className="h-10 w-3/4" />
              <Skeleton className="h-6 w-1/2" />
              <Skeleton className="h-24 w-full" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 pb-16 max-w-5xl mx-auto px-6 text-center">
          <BookIcon className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold text-foreground mb-2">Buku Tidak Ditemukan</h1>
          <p className="text-muted-foreground mb-6">
            Buku yang Anda cari tidak tersedia atau sudah dihapus.
          </p>
          <Button onClick={() => navigate("/perpustakaan")}>
            <ArrowLeft size={16} className="mr-2" />
            Kembali ke Perpustakaan
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="pt-24 pb-16 max-w-5xl mx-auto px-6">
        {/* Back Button */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="mb-8"
        >
          <Button variant="ghost" onClick={() => navigate("/perpustakaan")}>
            <ArrowLeft size={16} className="mr-2" />
            Kembali ke Katalog
          </Button>
        </motion.div>

        {/* Book Detail */}
        <div className="grid md:grid-cols-[300px_1fr] gap-8">
          {/* Book Cover */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="overflow-hidden">
              <div className="aspect-[3/4] bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                {book.cover_url ? (
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2">
                    <BookIcon className="h-20 w-20 text-foreground/40" />
                    <span className="text-2xl font-bold text-foreground/50 tracking-wider">RLK</span>
                  </div>
                )}
              </div>
            </Card>

            {/* Tombol Peminjaman Buku Lanjut ke WhatsApp */}
            <Dialog open={borrowDialogOpen} onOpenChange={setBorrowDialogOpen}>
              <DialogTrigger asChild>
                <Button 
                  className="w-full mt-4 bg-primary hover:bg-primary/90 text-primary-foreground font-medium shadow-md" 
                  size="lg"
                  disabled={book.stock === 0}
                >
                  <MessageSquare size={18} className="mr-2" />
                  {book.stock > 0 ? "Pinjam Buku (via WhatsApp)" : "Stok Habis"}
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <Bookmark className="h-5 w-5 text-primary" />
                    Formulir Peminjaman Buku
                  </DialogTitle>
                  <DialogDescription>
                    Isi data diri untuk meminjam <strong>"{book.title}"</strong>. Permintaan akan langsung diteruskan ke WhatsApp petugas perpustakaan.
                  </DialogDescription>
                </DialogHeader>

                <form onSubmit={handleBorrowSubmit} className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <Label htmlFor="borrower_name">Nama Lengkap <span className="text-primary">*</span></Label>
                    <Input
                      id="borrower_name"
                      required
                      placeholder="Masukkan nama Anda"
                      value={borrowForm.borrowerName}
                      onChange={(e) => setBorrowForm({ ...borrowForm, borrowerName: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label htmlFor="member_num">No. Anggota (Jika Ada)</Label>
                      <Input
                        id="member_num"
                        placeholder="Contoh: RLK-0012"
                        value={borrowForm.memberNumber}
                        onChange={(e) => setBorrowForm({ ...borrowForm, memberNumber: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="borrow_wa">No. WhatsApp <span className="text-primary">*</span></Label>
                      <Input
                        id="borrow_wa"
                        required
                        placeholder="08xxxxxxxxxx"
                        value={borrowForm.whatsapp}
                        onChange={(e) => setBorrowForm({ ...borrowForm, whatsapp: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="duration">Durasi Peminjaman</Label>
                    <Input
                      id="duration"
                      value={`${borrowForm.durationDays} hari (Standar Perpustakaan)`}
                      disabled
                      className="bg-muted text-muted-foreground"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="borrow_notes">Catatan Tambahan (Opsional)</Label>
                    <Input
                      id="borrow_notes"
                      placeholder="Contoh: Rencana ambil sore ini jam 15.00 WIB"
                      value={borrowForm.notes}
                      onChange={(e) => setBorrowForm({ ...borrowForm, notes: e.target.value })}
                    />
                  </div>

                  <div className="p-3 bg-muted/60 rounded-md text-xs text-muted-foreground space-y-1">
                    <p>• Peminjaman akan dikonfirmasi langsung via WhatsApp.</p>
                    <p>• Silakan bawa Kartu Anggota Digital saat pengambilan buku.</p>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <Button type="button" variant="outline" onClick={() => setBorrowDialogOpen(false)} className="flex-1">
                      Batal
                    </Button>
                    <Button type="submit" className="flex-1 bg-green-600 hover:bg-green-700 text-white gap-2">
                      <Send size={16} /> Lanjut WhatsApp
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </motion.div>

          {/* Book Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            {/* Title & Category */}
            <div>
              <Badge className="mb-3">{book.category}</Badge>
              <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
                {book.title}
              </h1>
              <p className="text-xl text-muted-foreground flex items-center gap-2">
                <User size={20} />
                {book.author}
              </p>
            </div>

            {/* Stock Status */}
            <div>
              <Badge 
                variant={book.stock > 0 ? "default" : "secondary"}
                className="text-sm px-3 py-1"
              >
                <Package size={14} className="mr-1" />
                {book.stock > 0 ? `${book.stock} eksemplar tersedia` : "Stok tidak tersedia"}
              </Badge>
            </div>

            {/* Synopsis */}
            {book.synopsis && (
              <Card>
                <CardContent className="pt-6">
                  <h3 className="font-semibold text-foreground mb-2 flex items-center gap-2">
                    <FileText size={18} />
                    Sinopsis
                  </h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {book.synopsis}
                  </p>
                </CardContent>
              </Card>
            )}

            {/* Book Details Grid */}
            <Card>
              <CardContent className="pt-6">
                <h3 className="font-semibold text-foreground mb-4">Detail Buku</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {book.publisher && (
                    <div className="flex items-start gap-3">
                      <Building className="text-muted-foreground mt-0.5" size={18} />
                      <div>
                        <p className="text-sm text-muted-foreground">Penerbit</p>
                        <p className="font-medium text-foreground">{book.publisher}</p>
                      </div>
                    </div>
                  )}
                  
                  {book.year_published && (
                    <div className="flex items-start gap-3">
                      <Calendar className="text-muted-foreground mt-0.5" size={18} />
                      <div>
                        <p className="text-sm text-muted-foreground">Tahun Terbit</p>
                        <p className="font-medium text-foreground">{book.year_published}</p>
                      </div>
                    </div>
                  )}
                  
                  {book.isbn && (
                    <div className="flex items-start gap-3">
                      <Hash className="text-muted-foreground mt-0.5" size={18} />
                      <div>
                        <p className="text-sm text-muted-foreground">ISBN</p>
                        <p className="font-medium text-foreground">{book.isbn}</p>
                      </div>
                    </div>
                    )}

                  <div className="flex items-start gap-3">
                    <Bookmark className="text-muted-foreground mt-0.5" size={18} />
                    <div>
                      <p className="text-sm text-muted-foreground">Nomor Panggil</p>
                      <p className="font-medium text-foreground">{book.call_number || "-"}</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-3">
                    <BookIcon className="text-muted-foreground mt-0.5" size={18} />
                    <div>
                      <p className="text-sm text-muted-foreground">Kategori</p>
                      <p className="font-medium text-foreground">{book.category}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default BookDetail;

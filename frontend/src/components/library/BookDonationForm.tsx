import { useState } from "react";
import { motion } from "framer-motion";
import { Gift, User, Mail, Phone, BookOpen, FileText, Send, Instagram } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useBookDonations } from "@/hooks/useBookDonations";

const BookDonationFormComponent = () => {
  const { createDonation } = useBookDonations();
  const [formData, setFormData] = useState({
    donor_name: "",
    donor_email: "",
    donor_phone: "",
    book_titles: "",
    book_count: 1,
    notes: "",
    instagram_username: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await createDonation.mutateAsync({
        donor_name: formData.donor_name,
        donor_email: formData.donor_email || undefined,
        donor_phone: formData.donor_phone || undefined,
        book_titles: formData.book_titles || `Donasi ${formData.book_count} buku`,
        book_count: formData.book_count,
        notes: formData.notes || undefined,
        instagram_username: formData.instagram_username || undefined,
      });

      // Reset form
      setFormData({
        donor_name: "",
        donor_email: "",
        donor_phone: "",
        book_titles: "",
        book_count: 1,
        notes: "",
        instagram_username: "",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <Card>
          <CardHeader className="text-center">
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Gift className="h-8 w-8 text-primary" />
            </div>
            <CardTitle className="text-2xl">Donasikan Buku Anda</CardTitle>
            <CardDescription>
              Bantu kami memperkaya koleksi perpustakaan dengan mendonasikan buku-buku Anda.
              Buku dalam kondisi baik dan layak baca sangat kami hargai.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Nama Donatur */}
              <div className="space-y-2">
                <Label htmlFor="donor_name" className="flex items-center gap-2">
                  <User size={16} />
                  Nama Lengkap *
                </Label>
                <Input
                  id="donor_name"
                  placeholder="Masukkan nama lengkap Anda"
                  value={formData.donor_name}
                  onChange={(e) => setFormData({ ...formData, donor_name: e.target.value })}
                  required
                />
              </div>

              {/* Email & Phone */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="donor_email" className="flex items-center gap-2">
                    <Mail size={16} />
                    Email
                  </Label>
                  <Input
                    id="donor_email"
                    type="email"
                    placeholder="email@contoh.com"
                    value={formData.donor_email}
                    onChange={(e) => setFormData({ ...formData, donor_email: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="donor_phone" className="flex items-center gap-2">
                    <Phone size={16} />
                    No. Telepon
                  </Label>
                  <Input
                    id="donor_phone"
                    type="tel"
                    placeholder="08xxxxxxxxxx"
                    value={formData.donor_phone}
                    onChange={(e) => setFormData({ ...formData, donor_phone: e.target.value })}
                  />
                </div>
              </div>

              {/* Judul Buku */}
              <div className="space-y-2">
                <Label htmlFor="book_titles" className="flex items-center gap-2">
                  <BookOpen size={16} />
                  Judul Buku yang Akan Didonasikan
                </Label>
                <Textarea
                  id="book_titles"
                  placeholder="Tuliskan judul-judul buku (opsional, bisa dikosongkan jika jumlah banyak)"
                  value={formData.book_titles}
                  onChange={(e) => setFormData({ ...formData, book_titles: e.target.value })}
                  rows={4}
                />
                <p className="text-xs text-muted-foreground">
                  Jika jumlah buku banyak, cukup isi jumlah buku saja di bawah. Judul bisa diinformasikan nanti.
                </p>
              </div>

              {/* Jumlah Buku */}
              <div className="space-y-2">
                <Label htmlFor="book_count" className="flex items-center gap-2">
                  Jumlah Buku *
                </Label>
                <Input
                  id="book_count"
                  type="number"
                  min="1"
                  max="20"
                  value={formData.book_count}
                  onChange={(e) => setFormData({ ...formData, book_count: Math.min(20, Math.max(1, parseInt(e.target.value) || 1)) })}
                  required
                />
                <p className="text-xs text-muted-foreground">Maksimal 20 buku per donasi</p>
              </div>

              {/* Catatan */}
              <div className="space-y-2">
                <Label htmlFor="notes" className="flex items-center gap-2">
                  <FileText size={16} />
                  Catatan Tambahan
                </Label>
                <Textarea
                  id="notes"
                  placeholder="Kondisi buku, waktu yang diinginkan untuk pengambilan, dll."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  rows={3}
                />
              </div>

              {/* Instagram Username */}
              <div className="space-y-2">
                <Label htmlFor="instagram_username" className="flex items-center gap-2">
                  <Instagram size={16} />
                  Username Instagram (Opsional)
                </Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">@</span>
                  <Input
                    id="instagram_username"
                    placeholder="username_instagram"
                    value={formData.instagram_username}
                    onChange={(e) => setFormData({ ...formData, instagram_username: e.target.value.replace(/@/g, "") })}
                    className="pl-8"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Kami akan mention Anda sebagai donatur di media sosial kami 💚</p>
              </div>

              <Button 
                type="submit" 
                className="w-full" 
                size="lg"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  "Mengirim..."
                ) : (
                  <>
                    <Send className="mr-2 h-4 w-4" />
                    Kirim Donasi
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      </motion.div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
        {[
          {
            title: "Buku Layak Baca",
            description: "Kami menerima buku dalam kondisi baik dan masih layak dibaca",
          },
          {
            title: "Semua Kategori",
            description: "Fiksi, non-fiksi, buku anak, buku pelajaran, dan lainnya",
          },
          {
            title: "Pengambilan Gratis",
            description: "Tim kami siap mengambil donasi Anda di lokasi yang disepakati",
          },
        ].map((item, index) => (
          <motion.div
            key={item.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + index * 0.1 }}
          >
            <Card className="text-center h-full">
              <CardContent className="p-4">
                <h4 className="font-semibold text-foreground mb-1">{item.title}</h4>
                <p className="text-sm text-muted-foreground">{item.description}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default BookDonationFormComponent;

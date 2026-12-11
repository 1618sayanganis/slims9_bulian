import { useState, useRef, useEffect } from "react";
import { motion, useInView } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import { Book, CalendarIcon, Plus, Trash2 } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { supabase } from "@/integrations/supabase/client";

interface BookEntry {
  title: string;
  author: string;
  condition: string;
}

const BookDonationForm = () => {
  const { toast } = useToast();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  
  const [quantity, setQuantity] = useState<number>(1);
  const [books, setBooks] = useState<BookEntry[]>([{ title: "", author: "", condition: "" }]);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    whatsapp: "",
    message: "",
  });
  const [deliveryDate, setDeliveryDate] = useState<Date | undefined>(undefined);
  const [deliveryTime, setDeliveryTime] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Update books array when quantity changes
  useEffect(() => {
    if (quantity > books.length) {
      const newBooks = [...books];
      for (let i = books.length; i < quantity; i++) {
        newBooks.push({ title: "", author: "", condition: "" });
      }
      setBooks(newBooks);
    } else if (quantity < books.length) {
      setBooks(books.slice(0, quantity));
    }
  }, [quantity]);

  const updateBook = (index: number, field: keyof BookEntry, value: string) => {
    const newBooks = [...books];
    newBooks[index] = { ...newBooks[index], [field]: value };
    setBooks(newBooks);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const bookTitles = quantity <= 5 
        ? books.map((b, i) => `${i + 1}. ${b.title} - ${b.author} (${b.condition})`).join("\n")
        : `Donasi ${quantity} buku`;
      const scheduleInfo = deliveryDate && deliveryTime 
        ? `\nJadwal Antar: ${format(deliveryDate, "dd MMMM yyyy", { locale: id })} pukul ${deliveryTime}`
        : "";

      const { error } = await supabase.from("book_donations").insert({
        donor_name: formData.name,
        donor_email: formData.email,
        donor_phone: formData.whatsapp,
        book_titles: bookTitles,
        book_count: quantity,
        notes: formData.message + scheduleInfo,
        status: "pending",
      });

      if (error) throw error;

      toast({
        title: "Donasi Buku Diterima",
        description: "Terima kasih atas donasi buku Anda! Mengarahkan konfirmasi ke WhatsApp admin...",
      });

      const waAdmin = "6282230920864";
      const waText = encodeURIComponent(
        `*Halo Admin Ruang Literasi Kaliurang, ada Donasi Buku Baru:*\n\n` +
        `👤 *Nama Donatur:* ${formData.name}\n` +
        `📧 *Email:* ${formData.email || "-"}\n` +
        `📱 *WhatsApp:* ${formData.whatsapp}\n` +
        `📚 *Jumlah Buku:* ${quantity} buku\n` +
        `📖 *Daftar Buku:*\n${bookTitles}\n` +
        (formData.message ? `💬 *Catatan:* ${formData.message}\n` : "") +
        (scheduleInfo ? `🗓️ *Jadwal Antar:* ${scheduleInfo.replace("\nJadwal Antar: ", "")}\n` : "") +
        `\nMohon dikonfirmasi penerimaan donasi buku ini. Terima kasih.`
      );

      window.open(`https://wa.me/${waAdmin}?text=${waText}`, "_blank");

      // Reset form
      setFormData({ name: "", email: "", whatsapp: "", message: "" });
      setQuantity(1);
      setBooks([{ title: "", author: "", condition: "" }]);
      setDeliveryDate(undefined);
      setDeliveryTime("");
    } catch (error) {
      console.error("Error submitting donation:", error);
      toast({
        title: "Gagal Mengirim",
        description: "Terjadi kesalahan. Silakan coba lagi.",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="donation" className="py-24 px-6 bg-card/50">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 40 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.6 }}
        className="max-w-2xl mx-auto"
      >
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-6">
            <Book className="w-8 h-8 text-primary" />
          </div>
          <p className="section-label mb-2">Yuk Berbagi Kebaikan melalui</p>
          <h2 className="section-title">Donasi Buku</h2>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          onSubmit={handleSubmit}
          className="space-y-6 bg-card p-8 rounded-2xl border border-border"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Nama <span className="text-primary">*</span>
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
                Email <span className="text-primary">*</span>
              </label>
              <Input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="bg-secondary border-border focus:border-primary"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">WhatsApp</label>
              <Input
                value={formData.whatsapp}
                onChange={(e) => setFormData({ ...formData, whatsapp: e.target.value })}
                className="bg-secondary border-border focus:border-primary"
              />
            </div>
          </div>

          {/* Quantity selector */}
          <div>
            <label className="block text-sm font-medium mb-2">
              Jumlah Buku <span className="text-primary">*</span>
            </label>
            <Input
              type="number"
              required
              min="1"
              max="20"
              value={quantity}
              onChange={(e) => setQuantity(Math.min(20, Math.max(1, parseInt(e.target.value) || 1)))}
              className="bg-secondary border-border focus:border-primary w-32"
            />
          </div>

          {/* Dynamic book entries - only show when 1-5 books */}
          {quantity <= 5 && (
            <div className="space-y-4">
              <label className="block text-sm font-medium">
                Detail Buku <span className="text-primary">*</span>
              </label>
              {books.map((book, index) => (
                <div key={index} className="p-4 bg-secondary/50 rounded-lg border border-border">
                  <p className="text-sm font-medium text-muted-foreground mb-3">Buku {index + 1}</p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Input
                      placeholder="Judul buku"
                      required
                      value={book.title}
                      onChange={(e) => updateBook(index, "title", e.target.value)}
                      className="bg-background border-border focus:border-primary"
                    />
                    <Input
                      placeholder="Penulis"
                      value={book.author}
                      onChange={(e) => updateBook(index, "author", e.target.value)}
                      className="bg-background border-border focus:border-primary"
                    />
                    <Select
                      value={book.condition}
                      onValueChange={(value) => updateBook(index, "condition", value)}
                    >
                      <SelectTrigger className="bg-background border-border">
                        <SelectValue placeholder="Kondisi" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="baru">Baru</SelectItem>
                        <SelectItem value="baik">Baik</SelectItem>
                        <SelectItem value="layak">Layak</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              ))}
            </div>
          )}
          {quantity > 5 && (
            <p className="text-sm text-muted-foreground bg-secondary/50 p-4 rounded-lg border border-border">
              Untuk donasi lebih dari 5 buku, detail judul buku bisa diinformasikan saat pengantaran.
            </p>
          )}

          {/* Delivery schedule */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium mb-2">
                Tanggal Pengantaran <span className="text-primary">*</span>
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal bg-secondary border-border",
                      !deliveryDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {deliveryDate ? format(deliveryDate, "dd MMMM yyyy", { locale: id }) : "Pilih tanggal"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={deliveryDate}
                    onSelect={setDeliveryDate}
                    disabled={(date) => date < new Date()}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>
            <div>
              <label className="block text-sm font-medium mb-2">
                Jam Pengantaran <span className="text-primary">*</span>
              </label>
              <Select value={deliveryTime} onValueChange={setDeliveryTime}>
                <SelectTrigger className="bg-secondary border-border">
                  <SelectValue placeholder="Pilih jam" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="09:00">09:00 - 10:00</SelectItem>
                  <SelectItem value="10:00">10:00 - 11:00</SelectItem>
                  <SelectItem value="11:00">11:00 - 12:00</SelectItem>
                  <SelectItem value="13:00">13:00 - 14:00</SelectItem>
                  <SelectItem value="14:00">14:00 - 15:00</SelectItem>
                  <SelectItem value="15:00">15:00 - 16:00</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Pesan/Deskripsi</label>
            <Textarea
              rows={3}
              value={formData.message}
              onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              className="bg-secondary border-border focus:border-primary resize-none"
              placeholder="Deskripsi tambahan tentang buku yang akan didonasikan..."
            />
          </div>

          <Button
            type="submit"
            disabled={isSubmitting || !deliveryDate || !deliveryTime}
            className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-6"
          >
            {isSubmitting ? "Mengirim..." : "Kirim Donasi Buku"}
          </Button>
        </motion.form>
      </motion.div>
    </section>
  );
};

export default BookDonationForm;

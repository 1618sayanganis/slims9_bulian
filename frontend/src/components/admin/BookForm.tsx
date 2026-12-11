import { useState } from "react";
import { Book, User, Tag, Building, Calendar, Package, FileText, Plus, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Book as BookType, BookFormData } from "@/hooks/useBooks";
import { useImageUpload } from "@/hooks/useImageUpload";
import { useAuthors } from "@/hooks/useAuthors";
import { usePublishers } from "@/hooks/usePublishers";
import { useSubjects } from "@/hooks/useSubjects";

interface BookFormProps {
  initialData?: BookType;
  onSubmit: (data: BookFormData) => Promise<void>;
  isLoading: boolean;
}

const categories = [
  "Umum", "Fiksi", "Non-Fiksi", "Anak-anak", "Pendidikan",
  "Agama", "Sejarah", "Sains", "Teknologi", "Bisnis", "Sastra", "Biografi",
];

/** Inline mini dialog to quickly add an Author */
const QuickAddAuthorDialog = ({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (id: string, name: string) => void;
}) => {
  const { createAuthor } = useAuthors();
  const [name, setName] = useState("");

  const handleAdd = async () => {
    if (!name.trim()) return;
    const result = await createAuthor.mutateAsync({ author_name: name.trim() }) as any;
    onCreated(result.id, result.author_name);
    setName("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Tambah Penulis Baru</DialogTitle>
        </DialogHeader>
        <Input
          placeholder="Nama penulis"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          autoFocus
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handleAdd} disabled={createAuthor.isPending || !name.trim()}>
            {createAuthor.isPending ? "Menyimpan..." : "Tambah"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

/** Inline mini dialog to quickly add a Subject */
const QuickAddSubjectDialog = ({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (id: string, name: string) => void;
}) => {
  const { createSubject } = useSubjects();
  const [name, setName] = useState("");

  const handleAdd = async () => {
    if (!name.trim()) return;
    const result = await createSubject.mutateAsync({ subject_name: name.trim() }) as any;
    onCreated(result.id, result.subject_name);
    setName("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Tambah Subjek Baru</DialogTitle>
        </DialogHeader>
        <Input
          placeholder="Nama subjek"
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          autoFocus
        />
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Batal</Button>
          <Button onClick={handleAdd} disabled={(createSubject as any).isPending || !name.trim()}>
            {(createSubject as any).isPending ? "Menyimpan..." : "Tambah"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const BookForm = ({ initialData, onSubmit, isLoading }: BookFormProps) => {
  const { uploadImage, isUploading } = useImageUpload();
  const { authors } = useAuthors();
  const { publishers } = usePublishers();
  const { subjects } = useSubjects();

  const [showQuickAddAuthor, setShowQuickAddAuthor] = useState(false);
  const [showQuickAddSubject, setShowQuickAddSubject] = useState(false);

  const [formData, setFormData] = useState<BookFormData>({
    title: initialData?.title || "",
    author: initialData?.author || "",
    author_id: initialData?.author_id || null,
    category: initialData?.category || "Umum",
    isbn: initialData?.isbn || "",
    synopsis: initialData?.synopsis || "",
    cover_url: initialData?.cover_url || "",
    publisher: initialData?.publisher || "",
    publisher_id: initialData?.publisher_id || null,
    subject_id: initialData?.subject_id || null,
    item_code: initialData?.item_code || "",
    call_number: initialData?.call_number || "",
    edition: initialData?.edition || "",
    classification: initialData?.classification || "",
    year_published: initialData?.year_published || undefined,
    stock: initialData?.stock || 1,
    is_visible: initialData?.is_visible !== false, // default true
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = await uploadImage(file);
      if (url) setFormData({ ...formData, cover_url: url });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedData = {
      ...formData,
      item_code: formData.item_code?.trim() || null,
      isbn: formData.isbn?.trim() || null,
    };
    await onSubmit(cleanedData);
  };

  return (
    <>
      <QuickAddAuthorDialog
        open={showQuickAddAuthor}
        onClose={() => setShowQuickAddAuthor(false)}
        onCreated={(id, name) => setFormData({ ...formData, author_id: id, author: name })}
      />
      <QuickAddSubjectDialog
        open={showQuickAddSubject}
        onClose={() => setShowQuickAddSubject(false)}
        onCreated={(id) => setFormData({ ...formData, subject_id: id })}
      />

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Cover Image */}
        <div className="space-y-2">
          <Label>Cover Buku</Label>
          <div className="flex items-start gap-4">
            <div className="w-32 h-44 bg-muted rounded-lg overflow-hidden flex items-center justify-center">
              {formData.cover_url ? (
                <img src={formData.cover_url} alt="Cover" className="w-full h-full object-cover" />
              ) : (
                <Book className="h-12 w-12 text-muted-foreground" />
              )}
            </div>
            <div className="flex-1 space-y-2">
              <Input type="file" accept="image/*" onChange={handleImageUpload} disabled={isUploading} />
              <p className="text-xs text-muted-foreground">Format: JPG, PNG. Maksimal 2MB.</p>
            </div>
          </div>
        </div>

        {/* Visibility Toggle */}
        <div className="flex items-center justify-between p-3 rounded-lg border border-border bg-muted/30">
          <div className="flex items-center gap-2">
            {formData.is_visible ? <Eye size={16} className="text-green-500" /> : <EyeOff size={16} className="text-muted-foreground" />}
            <span className="text-sm font-medium">Tampilkan di Katalog Publik</span>
          </div>
          <Switch
            checked={formData.is_visible !== false}
            onCheckedChange={(checked) => setFormData({ ...formData, is_visible: checked })}
          />
        </div>

        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="title" className="flex items-center gap-2">
            <Book size={16} />
            Judul Buku *
          </Label>
          <Input
            id="title"
            placeholder="Masukkan judul buku"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            required
          />
        </div>

        {/* Author and Subject */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="author" className="flex items-center gap-2">
                <User size={16} />
                Penulis *
              </Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-primary"
                onClick={() => setShowQuickAddAuthor(true)}
              >
                <Plus size={12} className="mr-1" /> Tambah Baru
              </Button>
            </div>
            <Select
              value={formData.author_id || ""}
              onValueChange={(value) => {
                const selectedAuthor = authors.find(a => a.id === value);
                setFormData({
                  ...formData,
                  author_id: value,
                  author: selectedAuthor ? selectedAuthor.author_name : ""
                });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih penulis" />
              </SelectTrigger>
              <SelectContent>
                {authors.map((a) => (
                  <SelectItem key={a.id} value={a.id}>
                    {a.author_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="flex items-center gap-2">
                <Tag size={16} />
                Subjek SLiMS
              </Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs text-primary"
                onClick={() => setShowQuickAddSubject(true)}
              >
                <Plus size={12} className="mr-1" /> Tambah Baru
              </Button>
            </div>
            <Select
              value={formData.subject_id || ""}
              onValueChange={(value) => setFormData({ ...formData, subject_id: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih subjek" />
              </SelectTrigger>
              <SelectContent>
                {subjects.map((s) => (
                  <SelectItem key={s.id} value={s.id}>
                    {s.subject_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Category & Publisher */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="flex items-center gap-2">
              <Tag size={16} />
              Kategori *
            </Label>
            <Select
              value={formData.category}
              onValueChange={(value) => setFormData({ ...formData, category: value })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih kategori" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label htmlFor="publisher" className="flex items-center gap-2">
              <Building size={16} />
              Penerbit
            </Label>
            <Select
              value={formData.publisher_id || ""}
              onValueChange={(value) => {
                const selectedPub = publishers.find(p => p.id === value);
                setFormData({
                  ...formData,
                  publisher_id: value,
                  publisher: selectedPub ? selectedPub.publisher_name : ""
                });
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Pilih penerbit" />
              </SelectTrigger>
              <SelectContent>
                {publishers.map((p) => (
                  <SelectItem key={p.id} value={p.id}>{p.publisher_name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Year & ISBN */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="year_published" className="flex items-center gap-2">
              <Calendar size={16} />
              Tahun Terbit
            </Label>
            <Input
              id="year_published"
              type="number"
              placeholder="Contoh: 2023"
              min="1800"
              max={new Date().getFullYear()}
              value={formData.year_published || ""}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  year_published: e.target.value ? parseInt(e.target.value) : undefined,
                })
              }
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="isbn">ISBN</Label>
            <Input
              id="isbn"
              placeholder="ISBN (opsional)"
              value={formData.isbn || ""}
              onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
            />
          </div>
        </div>

        {/* Stock, Item Code, Call Number */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label htmlFor="stock" className="flex items-center gap-2">
              <Package size={16} />
              Jumlah Stok *
            </Label>
            <Input
              id="stock"
              type="number"
              min="0"
              value={formData.stock}
              onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) || 0 })}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="item_code">Kode Item (Barcode)</Label>
            <Input
              id="item_code"
              placeholder="Contoh: B0001"
              value={formData.item_code || ""}
              onChange={(e) => setFormData({ ...formData, item_code: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="call_number">Nomor Panggil</Label>
            <Input
              id="call_number"
              placeholder="Contoh: 813.08"
              value={formData.call_number || ""}
              onChange={(e) => setFormData({ ...formData, call_number: e.target.value })}
            />
          </div>
        </div>

        {/* Synopsis */}
        <div className="space-y-2">
          <Label htmlFor="synopsis" className="flex items-center gap-2">
            <FileText size={16} />
            Sinopsis
          </Label>
          <Textarea
            id="synopsis"
            placeholder="Deskripsi singkat tentang buku ini"
            value={formData.synopsis || ""}
            onChange={(e) => setFormData({ ...formData, synopsis: e.target.value })}
            rows={4}
          />
        </div>

        <Button type="submit" className="w-full" disabled={isLoading || isUploading}>
          {isLoading ? "Menyimpan..." : initialData ? "Perbarui Buku" : "Tambah Buku"}
        </Button>
      </form>
    </>
  );
};

export default BookForm;

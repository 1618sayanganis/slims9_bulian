import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useImageUpload } from "@/hooks/useImageUpload";
import { Loader2, X, Image as ImageIcon } from "lucide-react";
import type { Article } from "@/hooks/useArticles";
import RichTextEditor from "./RichTextEditor";

const articleSchema = z.object({
  title: z.string().min(1, "Judul artikel harus diisi"),
  excerpt: z.string().optional(),
  content: z.string().min(1, "Konten artikel harus diisi"),
  category: z.string().optional(),
  author: z.string().optional(),
});

type ArticleFormData = z.infer<typeof articleSchema>;

interface ArticleFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ArticleFormData & { featured_image?: string }) => void;
  isSubmitting: boolean;
  article?: Article | null;
}

const ArticleForm: React.FC<ArticleFormProps> = ({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  article,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const { uploadImage, isUploading } = useImageUpload();

  const form = useForm<ArticleFormData>({
    resolver: zodResolver(articleSchema),
    defaultValues: {
      title: "",
      excerpt: "",
      content: "",
      category: "",
      author: "",
    },
  });

  useEffect(() => {
    if (article) {
      form.reset({
        title: article.title,
        excerpt: article.excerpt || "",
        content: article.content || "",
        category: article.category || "",
        author: article.author || "",
      });
      setImagePreview(article.featured_image);
    } else {
      form.reset({
        title: "",
        excerpt: "",
        content: "",
        category: "",
        author: "",
      });
      setImagePreview(null);
    }
    setImageFile(null);
  }, [article, form, open]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmit = async (data: ArticleFormData) => {
    let imageUrl = article?.featured_image;

    if (imageFile) {
      const uploadedUrl = await uploadImage(imageFile, "articles");
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
      }
    }

    onSubmit({
      ...data,
      featured_image: imageUrl || undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {article ? "Edit Artikel" : "Tambah Artikel Baru"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Image Upload */}
            <div className="space-y-2">
              <FormLabel>Gambar Utama</FormLabel>
              <div className="border-2 border-dashed rounded-lg p-4">
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full h-48 object-cover rounded"
                    />
                    <button
                      type="button"
                      onClick={removeImage}
                      className="absolute top-2 right-2 p-1 bg-destructive text-destructive-foreground rounded-full hover:opacity-90"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center h-48 cursor-pointer hover:bg-muted/50 rounded transition-colors">
                    <ImageIcon className="h-10 w-10 text-muted-foreground mb-2" />
                    <span className="text-sm text-muted-foreground">
                      Klik untuk upload gambar
                    </span>
                    <span className="text-xs text-muted-foreground mt-1">
                      JPG, PNG, WebP, GIF (max 5MB)
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                  </label>
                )}
              </div>
            </div>

            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Judul Artikel *</FormLabel>
                  <FormControl>
                    <Input placeholder="Judul artikel" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kategori</FormLabel>
                    <FormControl>
                      <Input placeholder="cth: Diskusi, Berita" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="author"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Pembicara/Penulis</FormLabel>
                    <FormControl>
                      <Input placeholder="Nama penulis" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="excerpt"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Ringkasan</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Ringkasan singkat artikel"
                      rows={2}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Konten Artikel *</FormLabel>
                  <FormControl>
                    <RichTextEditor
                      content={field.value}
                      onChange={field.onChange}
                      placeholder="Tulis konten artikel di sini..."
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose}>
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting || isUploading}>
                {(isSubmitting || isUploading) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {article ? "Simpan Perubahan" : "Tambah Artikel"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ArticleForm;

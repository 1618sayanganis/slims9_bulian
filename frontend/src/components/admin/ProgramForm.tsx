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
import { Tables } from "@/integrations/supabase/types";
import GalleryUpload from "@/components/shared/GalleryUpload";

const programSchema = z.object({
  title: z.string().min(1, "Nama program harus diisi"),
  description: z.string().min(1, "Deskripsi singkat harus diisi"),
  full_description: z.string().optional(),
  schedule: z.string().optional(),
  location: z.string().optional(),
  capacity: z.string().optional(),
  facilitator: z.string().optional(),
});

type ProgramFormData = z.infer<typeof programSchema>;

interface ProgramFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ProgramFormData & { image_url?: string; gallery?: string[] }) => void;
  isSubmitting: boolean;
  program?: Tables<"programs"> | null;
}

const ProgramForm: React.FC<ProgramFormProps> = ({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  program,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const { uploadImage, isUploading } = useImageUpload();

  const form = useForm<ProgramFormData>({
    resolver: zodResolver(programSchema),
    defaultValues: {
      title: "",
      description: "",
      full_description: "",
      schedule: "",
      location: "",
      capacity: "",
      facilitator: "",
    },
  });

  useEffect(() => {
    if (program) {
      form.reset({
        title: program.title,
        description: program.description || "",
        full_description: program.full_description || "",
        schedule: program.schedule || "",
        location: program.location || "",
        capacity: program.capacity || "",
        facilitator: program.facilitator || "",
      });
      setImagePreview(program.image_url);
      setGalleryImages(program.gallery || []);
    } else {
      form.reset({
        title: "",
        description: "",
        full_description: "",
        schedule: "",
        location: "",
        capacity: "",
        facilitator: "",
      });
      setImagePreview(null);
      setGalleryImages([]);
    }
    setImageFile(null);
  }, [program, form, open]);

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

  const handleSubmit = async (data: ProgramFormData) => {
    let imageUrl = program?.image_url;

    if (imageFile) {
      const uploadedUrl = await uploadImage(imageFile, "programs");
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
      }
    }

    onSubmit({
      ...data,
      image_url: imageUrl || undefined,
      gallery: galleryImages,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {program ? "Edit Program" : "Tambah Program Baru"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
            {/* Image Upload */}
            <div className="space-y-2">
              <FormLabel>Gambar</FormLabel>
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
                  <FormLabel>Nama Program *</FormLabel>
                  <FormControl>
                    <Input placeholder="Nama program" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deskripsi Singkat *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Deskripsi singkat tentang program"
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
              name="full_description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deskripsi Lengkap</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Deskripsi lengkap tentang program"
                      rows={5}
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="schedule"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Jadwal</FormLabel>
                    <FormControl>
                      <Input placeholder="cth: Sabtu, 16:00-18:00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lokasi</FormLabel>
                    <FormControl>
                      <Input placeholder="cth: Pendopo RLK" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="capacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kapasitas</FormLabel>
                    <FormControl>
                      <Input placeholder="cth: 30 peserta" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="facilitator"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fasilitator</FormLabel>
                    <FormControl>
                      <Input placeholder="cth: Tim RLK" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Gallery Upload */}
            <div className="space-y-2">
              <FormLabel>Galeri (max 5 gambar)</FormLabel>
              <GalleryUpload
                images={galleryImages}
                onChange={setGalleryImages}
                maxImages={5}
                folder="programs"
              />
            </div>

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={onClose}>
                Batal
              </Button>
              <Button type="submit" disabled={isSubmitting || isUploading}>
                {(isSubmitting || isUploading) && (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                )}
                {program ? "Simpan Perubahan" : "Tambah Program"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default ProgramForm;

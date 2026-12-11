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
  FormDescription,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useImageUpload } from "@/hooks/useImageUpload";
import { Loader2, X, Image as ImageIcon } from "lucide-react";
import { Tables } from "@/integrations/supabase/types";
import GalleryUpload from "@/components/shared/GalleryUpload";

const facilitySchema = z.object({
  title: z.string().min(1, "Nama fasilitas harus diisi"),
  description: z.string().min(1, "Deskripsi harus diisi"),
  category: z.string().min(1, "Kategori harus dipilih"),
  capacity: z.string().optional(),
  hours: z.string().optional(),
  amenities: z.string().optional(),
  bookable: z.boolean().optional(),
});

type FacilityFormData = z.infer<typeof facilitySchema>;

interface FacilityFormProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: FacilityFormData & { image_url?: string; gallery?: string[] }) => void;
  isSubmitting: boolean;
  facility?: Tables<"facilities"> | null;
}

const categories = [
  "Fasilitas",
  "Akomodasi",
  "Ruang Publik",
  "Studio",
  "Lainnya",
];

const FacilityForm: React.FC<FacilityFormProps> = ({
  open,
  onClose,
  onSubmit,
  isSubmitting,
  facility,
}) => {
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const { uploadImage, isUploading } = useImageUpload();

  const form = useForm<FacilityFormData>({
    resolver: zodResolver(facilitySchema),
    defaultValues: {
      title: "",
      description: "",
      category: "Fasilitas",
      capacity: "",
      hours: "",
      amenities: "",
      bookable: false,
    },
  });

  useEffect(() => {
    if (facility) {
      form.reset({
        title: facility.title,
        description: facility.description || "",
        category: facility.category,
        capacity: facility.capacity || "",
        hours: facility.hours || "",
        amenities: facility.amenities?.join(", ") || "",
        bookable: facility.bookable || false,
      });
      setImagePreview(facility.image_url);
      setGalleryImages(facility.gallery || []);
    } else {
      form.reset({
        title: "",
        description: "",
        category: "Fasilitas",
        capacity: "",
        hours: "",
        amenities: "",
        bookable: false,
      });
      setImagePreview(null);
      setGalleryImages([]);
    }
    setImageFile(null);
  }, [facility, form, open]);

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

  const handleSubmit = async (data: FacilityFormData) => {
    let imageUrl = facility?.image_url;

    if (imageFile) {
      const uploadedUrl = await uploadImage(imageFile, "facilities");
      if (uploadedUrl) {
        imageUrl = uploadedUrl;
      }
    }

    // Ensure gallery images are passed from component state, not form data
    console.log("Submitting with gallery:", galleryImages);
    
    onSubmit({
      ...data,
      image_url: imageUrl || undefined,
      gallery: galleryImages.length > 0 ? galleryImages : [],
    });
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {facility ? "Edit Fasilitas" : "Tambah Fasilitas Baru"}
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
                  <FormLabel>Nama Fasilitas *</FormLabel>
                  <FormControl>
                    <Input placeholder="Nama fasilitas" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Kategori *</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih kategori" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>
                          {cat}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deskripsi *</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Deskripsi singkat tentang fasilitas"
                      rows={3}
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
                name="capacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Kapasitas</FormLabel>
                    <FormControl>
                      <Input placeholder="cth: 50 orang" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="hours"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Jam Operasional</FormLabel>
                    <FormControl>
                      <Input placeholder="cth: 09.00 - 17.00 WIB" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="amenities"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Fasilitas Tersedia</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="WiFi, AC, Proyektor (pisahkan dengan koma)"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Bookable Toggle */}
            <FormField
              control={form.control}
              name="bookable"
              render={({ field }) => (
                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                  <div className="space-y-0.5">
                    <FormLabel className="text-base">Booking Aktif</FormLabel>
                    <FormDescription>
                      Aktifkan untuk menampilkan form booking di halaman detail fasilitas
                    </FormDescription>
                  </div>
                  <FormControl>
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            {/* Gallery Upload */}
            <div className="space-y-2">
              <FormLabel>Galeri (max 5 gambar)</FormLabel>
              <GalleryUpload
                images={galleryImages}
                onChange={setGalleryImages}
                maxImages={5}
                folder="facilities"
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
                {facility ? "Simpan Perubahan" : "Tambah Fasilitas"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default FacilityForm;

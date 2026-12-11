import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Pencil, Trash2, Eye, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useFacilities, useCreateFacility, useUpdateFacility, useDeleteFacility } from "@/hooks/useFacilities";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import FacilityForm from "@/components/admin/FacilityForm";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import { Tables } from "@/integrations/supabase/types";

const AdminFacilities = () => {
  const { data: facilities, isLoading, error } = useFacilities();
  const createFacility = useCreateFacility();
  const updateFacility = useUpdateFacility();
  const deleteFacility = useDeleteFacility();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedFacility, setSelectedFacility] = useState<Tables<"facilities"> | null>(null);
  const [facilityToDelete, setFacilityToDelete] = useState<Tables<"facilities"> | null>(null);

  const handleCreate = () => {
    setSelectedFacility(null);
    setFormOpen(true);
  };

  const handleEdit = (facility: Tables<"facilities">) => {
    setSelectedFacility(facility);
    setFormOpen(true);
  };

  const handleDelete = (facility: Tables<"facilities">) => {
    setFacilityToDelete(facility);
    setDeleteDialogOpen(true);
  };

  const handleFormSubmit = async (data: any) => {
    const amenities = data.amenities 
      ? data.amenities.split(",").map((s: string) => s.trim()).filter(Boolean)
      : [];

    if (selectedFacility) {
      await updateFacility.mutateAsync({
        id: selectedFacility.id,
        title: data.title,
        description: data.description,
        category: data.category,
        capacity: data.capacity || null,
        hours: data.hours || null,
        amenities,
        image_url: data.image_url || null,
        gallery: data.gallery || [],
        bookable: data.bookable || false,
      });
    } else {
      await createFacility.mutateAsync({
        title: data.title,
        description: data.description,
        category: data.category,
        capacity: data.capacity || null,
        hours: data.hours || null,
        amenities,
        image_url: data.image_url || null,
        gallery: data.gallery || [],
        bookable: data.bookable || false,
        slug: '',
      } as any);
    }
    setFormOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (facilityToDelete) {
      await deleteFacility.mutateAsync(facilityToDelete.id);
      setDeleteDialogOpen(false);
      setFacilityToDelete(null);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-muted/30">
        <Header />
        <main className="pt-24 pb-16 px-6">
          <div className="max-w-7xl mx-auto flex items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-muted/30">
        <Header />
        <main className="pt-24 pb-16 px-6">
          <div className="max-w-7xl mx-auto text-center py-20">
            <p className="text-destructive">Gagal memuat data fasilitas</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-muted/30">
      <Header />
      
      <main className="pt-24 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Link 
              to="/admin" 
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
            >
              <ArrowLeft size={18} />
              <span>Kembali ke Dashboard</span>
            </Link>
            
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Kelola Fasilitas</h1>
                <p className="text-muted-foreground mt-1">
                  {facilities?.length || 0} fasilitas terdaftar
                </p>
              </div>
              <Button onClick={handleCreate} className="gap-2">
                <Plus size={18} />
                Tambah Fasilitas
              </Button>
            </div>
          </motion.div>

          {/* Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-[80px]">Gambar</TableHead>
                      <TableHead>Nama Fasilitas</TableHead>
                      <TableHead>Kategori</TableHead>
                      <TableHead>Kapasitas</TableHead>
                      <TableHead>Jam Operasional</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {facilities?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          Belum ada fasilitas. Klik "Tambah Fasilitas" untuk menambahkan.
                        </TableCell>
                      </TableRow>
                    ) : (
                      facilities?.map((facility) => (
                        <TableRow key={facility.id}>
                          <TableCell>
                            {facility.image_url ? (
                              <img 
                                src={facility.image_url} 
                                alt={facility.title}
                                className="w-16 h-12 object-cover rounded"
                              />
                            ) : (
                              <div className="w-16 h-12 bg-muted rounded flex items-center justify-center">
                                <span className="text-xs text-muted-foreground">No img</span>
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <div>
                              <p className="font-medium">{facility.title}</p>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {facility.description}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">{facility.category}</Badge>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm">
                              {facility.capacity || "-"}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm text-muted-foreground">
                              {facility.hours || "-"}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                asChild
                              >
                                <Link to={`/fasilitas/${facility.slug}`}>
                                  <Eye className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleEdit(facility)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleDelete(facility)}
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>

      <Footer />

      <FacilityForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        isSubmitting={createFacility.isPending || updateFacility.isPending}
        facility={selectedFacility}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Hapus Fasilitas"
        description={`Apakah Anda yakin ingin menghapus "${facilityToDelete?.title}"? Tindakan ini tidak dapat dibatalkan.`}
        isDeleting={deleteFacility.isPending}
      />
    </div>
  );
};

export default AdminFacilities;

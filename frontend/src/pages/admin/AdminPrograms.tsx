import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Pencil, Trash2, Eye, Calendar, MapPin, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { usePrograms, useCreateProgram, useUpdateProgram, useDeleteProgram } from "@/hooks/usePrograms";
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
import ProgramForm from "@/components/admin/ProgramForm";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import { Tables } from "@/integrations/supabase/types";

const AdminPrograms = () => {
  const { data: programs, isLoading, error } = usePrograms();
  const createProgram = useCreateProgram();
  const updateProgram = useUpdateProgram();
  const deleteProgram = useDeleteProgram();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<Tables<"programs"> | null>(null);
  const [programToDelete, setProgramToDelete] = useState<Tables<"programs"> | null>(null);

  const handleCreate = () => {
    setSelectedProgram(null);
    setFormOpen(true);
  };

  const handleEdit = (program: Tables<"programs">) => {
    setSelectedProgram(program);
    setFormOpen(true);
  };

  const handleDelete = (program: Tables<"programs">) => {
    setProgramToDelete(program);
    setDeleteDialogOpen(true);
  };

  const handleFormSubmit = async (data: any) => {
    if (selectedProgram) {
      await updateProgram.mutateAsync({
        id: selectedProgram.id,
        title: data.title,
        description: data.description,
        full_description: data.full_description || null,
        schedule: data.schedule || null,
        location: data.location || null,
        capacity: data.capacity || null,
        facilitator: data.facilitator || null,
        image_url: data.image_url || null,
      });
    } else {
      await createProgram.mutateAsync({
        title: data.title,
        description: data.description,
        full_description: data.full_description || null,
        schedule: data.schedule || null,
        location: data.location || null,
        capacity: data.capacity || null,
        facilitator: data.facilitator || null,
        image_url: data.image_url || null,
        slug: '',
      } as any);
    }
    setFormOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (programToDelete) {
      await deleteProgram.mutateAsync(programToDelete.id);
      setDeleteDialogOpen(false);
      setProgramToDelete(null);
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
            <p className="text-destructive">Gagal memuat data program</p>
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
                <h1 className="text-3xl font-bold text-foreground">Kelola Program</h1>
                <p className="text-muted-foreground mt-1">
                  {programs?.length || 0} program terdaftar
                </p>
              </div>
              <Button onClick={handleCreate} className="gap-2">
                <Plus size={18} />
                Tambah Program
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
                      <TableHead>Nama Program</TableHead>
                      <TableHead>Jadwal</TableHead>
                      <TableHead>Lokasi</TableHead>
                      <TableHead>Kapasitas</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {programs?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          Belum ada program. Klik "Tambah Program" untuk menambahkan.
                        </TableCell>
                      </TableRow>
                    ) : (
                      programs?.map((program) => (
                        <TableRow key={program.id}>
                          <TableCell>
                            {program.image_url ? (
                              <img 
                                src={program.image_url} 
                                alt={program.title}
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
                              <p className="font-medium">{program.title}</p>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {program.description}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span className="line-clamp-2">{program.schedule || "-"}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-sm">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              <span className="line-clamp-1">{program.location || "-"}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <span className="text-sm">{program.capacity || "-"}</span>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                asChild
                              >
                                <Link to={`/program/${program.slug}`}>
                                  <Eye className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleEdit(program)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => handleDelete(program)}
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

      <ProgramForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        isSubmitting={createProgram.isPending || updateProgram.isPending}
        program={selectedProgram}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Hapus Program"
        description={`Apakah Anda yakin ingin menghapus "${programToDelete?.title}"? Tindakan ini tidak dapat dibatalkan.`}
        isDeleting={deleteProgram.isPending}
      />
    </div>
  );
};

export default AdminPrograms;
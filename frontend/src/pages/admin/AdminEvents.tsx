import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Plus, Pencil, Trash2, Eye, Calendar, MapPin, Loader2, Users } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useEvents, useCreateEvent, useUpdateEvent, useDeleteEvent, Event } from "@/hooks/useEvents";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import EventForm from "@/components/admin/EventForm";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import EventRegistrationsDialog from "@/components/admin/EventRegistrationsDialog";
import { format } from "date-fns";
import { id } from "date-fns/locale";

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  upcoming: { label: "Akan Datang", variant: "default" },
  ongoing: { label: "Berlangsung", variant: "secondary" },
  completed: { label: "Selesai", variant: "outline" },
  cancelled: { label: "Dibatalkan", variant: "destructive" },
};

const AdminEvents = () => {
  const { data: events, isLoading, error } = useEvents();
  const createEvent = useCreateEvent();
  const updateEvent = useUpdateEvent();
  const deleteEvent = useDeleteEvent();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [eventToDelete, setEventToDelete] = useState<Event | null>(null);
  const [registrationsEvent, setRegistrationsEvent] = useState<Event | null>(null);

  const handleCreate = () => {
    setSelectedEvent(null);
    setFormOpen(true);
  };

  const handleEdit = (event: Event) => {
    setSelectedEvent(event);
    setFormOpen(true);
  };

  const handleDelete = (event: Event) => {
    setEventToDelete(event);
    setDeleteDialogOpen(true);
  };

  const handleFormSubmit = async (data: any) => {
    if (selectedEvent) {
      await updateEvent.mutateAsync({
        id: selectedEvent.id,
        title: data.title,
        description: data.description,
        full_description: data.full_description || null,
        start_date: data.start_date,
        end_date: data.end_date,
        location: data.location || null,
        capacity: data.capacity || null,
        image_url: data.image_url || null,
        gallery: data.gallery || [],
        registration_link: data.registration_link || null,
        registration_deadline: data.registration_deadline || null,
        status: data.status,
      });
    } else {
      await createEvent.mutateAsync({
        title: data.title,
        description: data.description,
        full_description: data.full_description || null,
        start_date: data.start_date,
        end_date: data.end_date,
        location: data.location || null,
        capacity: data.capacity || null,
        image_url: data.image_url || null,
        gallery: data.gallery || [],
        registration_link: data.registration_link || null,
        registration_deadline: data.registration_deadline || null,
        status: data.status,
      });
    }
    setFormOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (eventToDelete) {
      await deleteEvent.mutateAsync(eventToDelete.id);
      setDeleteDialogOpen(false);
      setEventToDelete(null);
    }
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "d MMM yyyy", { locale: id });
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
            <p className="text-destructive">Gagal memuat data event</p>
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
                <h1 className="text-3xl font-bold text-foreground">Kelola Event</h1>
                <p className="text-muted-foreground mt-1">
                  {events?.length || 0} event terdaftar
                </p>
              </div>
              <Button onClick={handleCreate} className="gap-2">
                <Plus size={18} />
                Tambah Event
              </Button>
            </div>
          </motion.div>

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
                      <TableHead>Nama Event</TableHead>
                      <TableHead>Tanggal</TableHead>
                      <TableHead>Lokasi</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead className="text-right">Aksi</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {events?.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-muted-foreground">
                          Belum ada event. Klik "Tambah Event" untuk menambahkan.
                        </TableCell>
                      </TableRow>
                    ) : (
                      events?.map((event) => (
                        <TableRow key={event.id}>
                          <TableCell>
                            {event.image_url ? (
                              <img
                                src={event.image_url}
                                alt={event.title}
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
                              <p className="font-medium">{event.title}</p>
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {event.description}
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-sm">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span>
                                {formatDate(event.start_date)}
                                {event.start_date !== event.end_date && ` — ${formatDate(event.end_date)}`}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2 text-sm">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              <span className="line-clamp-1">{event.location || "-"}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={statusLabels[event.status]?.variant || "outline"}>
                              {statusLabels[event.status]?.label || event.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-right">
                            <div className="flex items-center justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setRegistrationsEvent(event)}
                                title="Lihat Peserta"
                              >
                                <Users className="h-4 w-4" />
                              </Button>
                              <Button variant="ghost" size="icon" asChild>
                                <Link to={`/event/${(event as any).slug || event.id}`}>
                                  <Eye className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(event)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(event)}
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

      <EventForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={handleFormSubmit}
        isSubmitting={createEvent.isPending || updateEvent.isPending}
        event={selectedEvent}
      />

      <DeleteConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Hapus Event"
        description={`Apakah Anda yakin ingin menghapus "${eventToDelete?.title}"? Tindakan ini tidak dapat dibatalkan.`}
        isDeleting={deleteEvent.isPending}
      />

      {registrationsEvent && (
        <EventRegistrationsDialog
          open={!!registrationsEvent}
          onClose={() => setRegistrationsEvent(null)}
          eventId={registrationsEvent.id}
          eventTitle={registrationsEvent.title}
        />
      )}
    </div>
  );
};

export default AdminEvents;

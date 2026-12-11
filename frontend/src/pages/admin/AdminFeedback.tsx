import { useState } from "react";
import { motion } from "framer-motion";
import { MessageSquare, Search, Trash2, Mail, Clock, Check, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { id as idLocale } from "date-fns/locale";

interface Feedback {
  id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  created_at: string;
}

const AdminFeedback = () => {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deletingFeedback, setDeletingFeedback] = useState<Feedback | null>(null);
  const [viewingFeedback, setViewingFeedback] = useState<Feedback | null>(null);

  const { data: feedbacks = [], isLoading } = useQuery({
    queryKey: ["admin-feedback"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("feedback")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Feedback[];
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase
        .from("feedback")
        .update({ status })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-feedback"] });
      toast({ title: "Status diperbarui" });
    },
  });

  const deleteFeedback = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("feedback").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-feedback"] });
      toast({ title: "Feedback dihapus" });
    },
  });

  const filteredFeedbacks = feedbacks.filter((f) => {
    const matchesSearch =
      f.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      f.message.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || f.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async () => {
    if (deletingFeedback) {
      await deleteFeedback.mutateAsync(deletingFeedback.id);
      setDeletingFeedback(null);
    }
  };

  const handleView = (feedback: Feedback) => {
    setViewingFeedback(feedback);
    if (feedback.status === "unread") {
      updateStatus.mutate({ id: feedback.id, status: "read" });
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "unread":
        return <Badge variant="destructive"><Clock className="mr-1 h-3 w-3" /> Belum Dibaca</Badge>;
      case "read":
        return <Badge variant="secondary"><Eye className="mr-1 h-3 w-3" /> Sudah Dibaca</Badge>;
      case "responded":
        return <Badge variant="default" className="bg-green-500"><Check className="mr-1 h-3 w-3" /> Ditanggapi</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const stats = {
    total: feedbacks.length,
    unread: feedbacks.filter((f) => f.status === "unread").length,
    read: feedbacks.filter((f) => f.status === "read").length,
    responded: feedbacks.filter((f) => f.status === "responded").length,
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground mb-2 inline-block">
              ← Kembali ke Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-foreground">Kritik & Saran</h1>
            <p className="text-muted-foreground">Kelola masukan dari pengunjung</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-xs text-muted-foreground">Total Masukan</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-destructive" />
                <div>
                  <p className="text-2xl font-bold">{stats.unread}</p>
                  <p className="text-xs text-muted-foreground">Belum Dibaca</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="text-2xl font-bold">{stats.read}</p>
                  <p className="text-xs text-muted-foreground">Sudah Dibaca</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Check className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">{stats.responded}</p>
                  <p className="text-xs text-muted-foreground">Ditanggapi</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
            <Input
              placeholder="Cari nama, email, atau pesan..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-48">
              <SelectValue placeholder="Filter status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Semua Status</SelectItem>
              <SelectItem value="unread">Belum Dibaca</SelectItem>
              <SelectItem value="read">Sudah Dibaca</SelectItem>
              <SelectItem value="responded">Ditanggapi</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Feedback List */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="p-6">
                  <div className="h-4 bg-muted rounded w-1/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredFeedbacks.length === 0 ? (
          <Card className="p-12 text-center">
            <MessageSquare className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery || statusFilter !== "all" ? "Tidak ditemukan" : "Belum ada masukan"}
            </h3>
            <p className="text-muted-foreground">
              {searchQuery || statusFilter !== "all"
                ? "Coba ubah filter pencarian Anda"
                : "Kritik & saran dari pengunjung akan muncul di sini"}
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredFeedbacks.map((feedback, index) => (
              <motion.div
                key={feedback.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className={`hover:shadow-md transition-shadow ${feedback.status === "unread" ? "border-primary/50 bg-primary/5" : ""}`}>
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1 space-y-2 cursor-pointer" onClick={() => handleView(feedback)}>
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-foreground">{feedback.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(feedback.created_at), "dd MMMM yyyy, HH:mm", { locale: idLocale })}
                            </p>
                          </div>
                          {getStatusBadge(feedback.status)}
                        </div>
                        <a href={`mailto:${feedback.email}`} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
                          <Mail size={14} />
                          {feedback.email}
                        </a>
                        <p className="text-sm text-foreground line-clamp-2">{feedback.message}</p>
                      </div>

                      <div className="flex flex-col gap-2">
                        <Select
                          value={feedback.status}
                          onValueChange={(value) =>
                            updateStatus.mutate({ id: feedback.id, status: value })
                          }
                        >
                          <SelectTrigger className="w-36">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="unread">Belum Dibaca</SelectItem>
                            <SelectItem value="read">Sudah Dibaca</SelectItem>
                            <SelectItem value="responded">Ditanggapi</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeletingFeedback(feedback)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Hapus
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* View Dialog */}
      <Dialog open={!!viewingFeedback} onOpenChange={() => setViewingFeedback(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Detail Kritik & Saran</DialogTitle>
          </DialogHeader>
          {viewingFeedback && (
            <div className="space-y-4">
              <div>
                <p className="text-sm text-muted-foreground">Nama</p>
                <p className="font-medium">{viewingFeedback.name}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Email</p>
                <a href={`mailto:${viewingFeedback.email}`} className="font-medium text-primary hover:underline">
                  {viewingFeedback.email}
                </a>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tanggal</p>
                <p className="font-medium">
                  {format(new Date(viewingFeedback.created_at), "dd MMMM yyyy, HH:mm", { locale: idLocale })}
                </p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pesan</p>
                <p className="font-medium whitespace-pre-wrap">{viewingFeedback.message}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <DeleteConfirmDialog
        open={!!deletingFeedback}
        onClose={() => setDeletingFeedback(null)}
        onConfirm={handleDelete}
        title="Hapus Feedback"
        description={`Apakah Anda yakin ingin menghapus feedback dari "${deletingFeedback?.name}"? Tindakan ini tidak dapat dibatalkan.`}
        isDeleting={deleteFeedback.isPending}
      />
    </div>
  );
};

export default AdminFeedback;

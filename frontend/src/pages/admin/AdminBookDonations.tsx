import { useState } from "react";
import { motion } from "framer-motion";
import { Gift, Search, Check, X, Clock, Trash2, Mail, Phone, BookOpen, Instagram } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBookDonations, BookDonation } from "@/hooks/useBookDonations";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import { format } from "date-fns";
import { id } from "date-fns/locale";

const AdminBookDonations = () => {
  const { donations, isLoading, updateDonationStatus, deleteDonation } = useBookDonations();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [deletingDonation, setDeletingDonation] = useState<BookDonation | null>(null);

  const filteredDonations = donations.filter((donation) => {
    const matchesSearch =
      donation.donor_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      donation.book_titles.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || donation.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async () => {
    if (deletingDonation) {
      await deleteDonation.mutateAsync(deletingDonation.id);
      setDeletingDonation(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary"><Clock className="mr-1 h-3 w-3" /> Menunggu</Badge>;
      case "accepted":
        return <Badge variant="default" className="bg-green-500"><Check className="mr-1 h-3 w-3" /> Diterima</Badge>;
      case "rejected":
        return <Badge variant="destructive"><X className="mr-1 h-3 w-3" /> Ditolak</Badge>;
      case "completed":
        return <Badge variant="default"><Check className="mr-1 h-3 w-3" /> Selesai</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const stats = {
    total: donations.length,
    pending: donations.filter((d) => d.status === "pending").length,
    accepted: donations.filter((d) => d.status === "accepted").length,
    completed: donations.filter((d) => d.status === "completed").length,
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
            <h1 className="text-3xl font-bold text-foreground">Kelola Donasi Buku</h1>
            <p className="text-muted-foreground">Lihat dan kelola pengajuan donasi buku</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Gift className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{stats.total}</p>
                  <p className="text-xs text-muted-foreground">Total Donasi</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-yellow-500" />
                <div>
                  <p className="text-2xl font-bold">{stats.pending}</p>
                  <p className="text-xs text-muted-foreground">Menunggu</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Check className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">{stats.accepted}</p>
                  <p className="text-xs text-muted-foreground">Diterima</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">{stats.completed}</p>
                  <p className="text-xs text-muted-foreground">Selesai</p>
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
              placeholder="Cari nama donatur atau judul buku..."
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
              <SelectItem value="pending">Menunggu</SelectItem>
              <SelectItem value="accepted">Diterima</SelectItem>
              <SelectItem value="rejected">Ditolak</SelectItem>
              <SelectItem value="completed">Selesai</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Donations List */}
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
        ) : filteredDonations.length === 0 ? (
          <Card className="p-12 text-center">
            <Gift className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {searchQuery || statusFilter !== "all"
                ? "Donasi tidak ditemukan"
                : "Belum ada donasi"}
            </h3>
            <p className="text-muted-foreground">
              {searchQuery || statusFilter !== "all"
                ? "Coba ubah filter pencarian Anda"
                : "Pengajuan donasi buku akan muncul di sini"}
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredDonations.map((donation, index) => (
              <motion.div
                key={donation.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-start justify-between">
                          <div>
                            <h3 className="font-semibold text-foreground text-lg">
                              {donation.donor_name}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {format(new Date(donation.created_at), "dd MMMM yyyy, HH:mm", { locale: id })}
                            </p>
                          </div>
                          {getStatusBadge(donation.status)}
                        </div>

                        <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                          {donation.donor_email && (
                            <a href={`mailto:${donation.donor_email}`} className="flex items-center gap-1 hover:text-primary">
                              <Mail size={14} />
                              {donation.donor_email}
                            </a>
                          )}
                          {donation.donor_phone && (
                            <a href={`tel:${donation.donor_phone}`} className="flex items-center gap-1 hover:text-primary">
                              <Phone size={14} />
                              {donation.donor_phone}
                            </a>
                          )}
                          {donation.instagram_username && (
                            <a
                              href={`https://instagram.com/${donation.instagram_username}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center gap-1 hover:text-pink-500"
                            >
                              <Instagram size={14} />
                              @{donation.instagram_username}
                            </a>
                          )}
                        </div>

                        <div className="bg-muted/50 rounded-lg p-3">
                          <p className="text-sm font-medium text-foreground mb-1">
                            Buku yang akan didonasikan ({donation.book_count} buku):
                          </p>
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                            {donation.book_titles}
                          </p>
                        </div>

                        {donation.notes && (
                          <p className="text-sm text-muted-foreground italic">
                            Catatan: {donation.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col gap-2">
                        <Select
                          value={donation.status}
                          onValueChange={(value) =>
                            updateDonationStatus.mutate({ id: donation.id, status: value })
                          }
                        >
                          <SelectTrigger className="w-36">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Menunggu</SelectItem>
                            <SelectItem value="accepted">Terima</SelectItem>
                            <SelectItem value="rejected">Tolak</SelectItem>
                            <SelectItem value="completed">Selesai</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setDeletingDonation(donation)}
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

      {/* Delete Confirm Dialog */}
      <DeleteConfirmDialog
        open={!!deletingDonation}
        onClose={() => setDeletingDonation(null)}
        onConfirm={handleDelete}
        title="Hapus Donasi"
        description={`Apakah Anda yakin ingin menghapus pengajuan donasi dari "${deletingDonation?.donor_name}"? Tindakan ini tidak dapat dibatalkan.`}
        isDeleting={deleteDonation.isPending}
      />
    </div>
  );
};

export default AdminBookDonations;

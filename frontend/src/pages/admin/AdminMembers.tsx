import { useState, useEffect } from "react";
import { format } from "date-fns";
import { id, id as idLocale } from "date-fns/locale";
import { Users, Search, Trash2, Eye, ArrowLeft, CheckCircle, XCircle, Filter, ChevronLeft, ChevronRight, Clock, Check, X, Mail, Phone, FileText, ExternalLink, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import DigitalMemberCard from "@/components/library/DigitalMemberCard";
import { useMembers, Member } from "@/hooks/useMembers";
import { supabase } from "@/integrations/supabase/client";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Switch } from "@/components/ui/switch";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { CreditCard } from "lucide-react";
import { exportToCSV } from "@/lib/exportUtils";

interface Volunteer {
  id: string;
  name: string;
  email: string;
  whatsapp: string;
  member_id: string | null;
  cv_url: string | null;
  status: string;
  created_at: string;
}

const AdminMembers = () => {
  const { members, isLoading, deleteMember, updateMember } = useMembers();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { settings, updateSetting } = useSiteSettings();
  const isVolunteerOpen = settings?.volunteer_registration_open !== "false";
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<Member | null>(null);
  const [viewCardMember, setViewCardMember] = useState<Member | null>(null);

  // Volunteer state
  const [volSearchQuery, setVolSearchQuery] = useState("");
  const [volStatusFilter, setVolStatusFilter] = useState<string>("all");
  const [deletingVolunteer, setDeletingVolunteer] = useState<Volunteer | null>(null);

  const { data: volunteers = [], isLoading: volLoading } = useQuery({
    queryKey: ["admin-volunteers"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("volunteers")
        .select("*")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data as Volunteer[];
    },
  });

  const updateVolStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      const { error } = await supabase.from("volunteers").update({ status }).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-volunteers"] });
      toast({ title: "Status volunteer diperbarui" });
    },
  });

  const deleteVolunteer = useMutation({
    mutationFn: async (volId: string) => {
      const { error } = await supabase.from("volunteers").delete().eq("id", volId);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin-volunteers"] });
      toast({ title: "Data volunteer dihapus" });
    },
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      member.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      member.member_id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || member.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredMembers.length / itemsPerPage);
  const paginatedMembers = filteredMembers.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const filteredVolunteers = volunteers.filter((v) => {
    const matchesSearch =
      v.name.toLowerCase().includes(volSearchQuery.toLowerCase()) ||
      v.email.toLowerCase().includes(volSearchQuery.toLowerCase());
    const matchesStatus = volStatusFilter === "all" || v.status === volStatusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async () => {
    if (memberToDelete) {
      await deleteMember.mutateAsync(memberToDelete.id);
      setMemberToDelete(null);
    }
  };

  const handleVolDelete = async () => {
    if (deletingVolunteer) {
      await deleteVolunteer.mutateAsync(deletingVolunteer.id);
      setDeletingVolunteer(null);
    }
  };

  const handleStatusChange = async (member: Member, newStatus: string) => {
    await updateMember.mutateAsync({ id: member.id, status: newStatus });
  };

  const handleExportMembersCSV = () => {
    const csvData = members.map(m => ({
      NoAnggota: m.member_id,
      NamaLengkap: m.full_name,
      Email: m.email,
      Telepon: m.phone || "",
      Alamat: m.address || "",
      TanggalLahir: m.birth_date || "",
      Status: m.status,
      TanggalDaftar: m.created_at ? format(new Date(m.created_at), "yyyy-MM-dd") : "",
      TanggalKadaluarsa: m.expires_at ? format(new Date(m.expires_at), "yyyy-MM-dd") : "",
    }));
    exportToCSV(csvData, "data-anggota");
  };

  const getStatusBadge = (member: Member) => {
    const isExpired = new Date(member.expires_at) < new Date();
    if (isExpired) return <Badge variant="destructive">Kadaluarsa</Badge>;
    return member.status === "active" ? (
      <Badge variant="default" className="bg-green-500">Aktif</Badge>
    ) : (
      <Badge variant="secondary">Tidak Aktif</Badge>
    );
  };

  const getVolStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return <Badge variant="secondary"><Clock className="mr-1 h-3 w-3" /> Menunggu</Badge>;
      case "accepted":
        return <Badge variant="default" className="bg-green-500"><Check className="mr-1 h-3 w-3" /> Diterima</Badge>;
      case "rejected":
        return <Badge variant="destructive"><X className="mr-1 h-3 w-3" /> Ditolak</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const volStats = {
    total: volunteers.length,
    pending: volunteers.filter((v) => v.status === "pending").length,
    accepted: volunteers.filter((v) => v.status === "accepted").length,
    rejected: volunteers.filter((v) => v.status === "rejected").length,
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <section className="pt-24 pb-16">
        <div className="max-w-7xl mx-auto px-6">
          {/* Header */}
          <div className="mb-8">
            <Link to="/admin" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft size={16} />
              Kembali ke Dashboard
            </Link>
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                  <Users className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Manajemen Anggota & Volunteer</h1>
                  <p className="text-muted-foreground">Kelola data anggota dan pendaftaran volunteer</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={handleExportMembersCSV}>
                  <Download className="mr-2 h-4 w-4" />
                  Export CSV
                </Button>
                <Link to="/admin/anggota/import">
                  <Button variant="outline">Import CSV</Button>
                </Link>
              </div>
            </div>
          </div>

          <Tabs defaultValue="members" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-6">
              <TabsTrigger value="members" className="gap-2">
                <CreditCard className="h-4 w-4" />
                Anggota ({members.length})
              </TabsTrigger>
              <TabsTrigger value="volunteers" className="gap-2">
                <Users className="h-4 w-4" />
                Volunteer ({volunteers.length})
              </TabsTrigger>
            </TabsList>

            {/* ===== ANGGOTA TAB ===== */}
            <TabsContent value="members">
              {/* Search and Filters */}
              <Card className="mb-6">
                <CardContent className="pt-6">
                  <div className="flex flex-col md:flex-row gap-4">
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={18} />
                      <Input
                        placeholder="Cari nama, email, atau nomor anggota..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <div className="w-full md:w-[200px]">
                      <Select value={statusFilter} onValueChange={setStatusFilter}>
                        <SelectTrigger>
                          <div className="flex items-center gap-2">
                            <Filter size={16} className="text-muted-foreground" />
                            <SelectValue placeholder="Status" />
                          </div>
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">Semua Status</SelectItem>
                          <SelectItem value="active">Aktif</SelectItem>
                          <SelectItem value="inactive">Tidak Aktif</SelectItem>
                          <SelectItem value="suspended">Ditangguhkan</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm">Total Anggota</p>
                        <p className="text-3xl font-bold text-foreground">{members.length}</p>
                      </div>
                      <Users className="w-8 h-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm">Anggota Aktif</p>
                        <p className="text-3xl font-bold text-green-500">
                          {members.filter(m => m.status === "active" && new Date(m.expires_at) > new Date()).length}
                        </p>
                      </div>
                      <CheckCircle className="w-8 h-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-muted-foreground text-sm">Kadaluarsa</p>
                        <p className="text-3xl font-bold text-destructive">
                          {members.filter(m => new Date(m.expires_at) < new Date()).length}
                        </p>
                      </div>
                      <XCircle className="w-8 h-8 text-destructive" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Table */}
              <Card>
                <CardHeader>
                  <CardTitle>Daftar Anggota</CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoading ? (
                    <div className="text-center py-8 text-muted-foreground">Memuat data...</div>
                  ) : filteredMembers.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      {searchQuery ? "Tidak ada hasil ditemukan" : "Belum ada anggota terdaftar"}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>No. Anggota</TableHead>
                              <TableHead>Nama</TableHead>
                              <TableHead>Email</TableHead>
                              <TableHead>Telepon</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Bergabung</TableHead>
                              <TableHead className="text-right">Aksi</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {paginatedMembers.map((member) => (
                              <TableRow key={member.id}>
                                <TableCell className="font-mono font-bold text-primary">{member.member_id}</TableCell>
                                <TableCell className="font-medium">{member.full_name}</TableCell>
                                <TableCell>{member.email}</TableCell>
                                <TableCell>{member.phone || "-"}</TableCell>
                                <TableCell>{getStatusBadge(member)}</TableCell>
                                <TableCell>{format(new Date(member.joined_at), "dd MMM yyyy", { locale: id })}</TableCell>
                                <TableCell className="text-right">
                                  <div className="flex items-center justify-end gap-2">
                                    <Button variant="ghost" size="icon" onClick={() => setViewCardMember(member)} title="Lihat Kartu">
                                      <Eye size={16} />
                                    </Button>
                                    <Select value={member.status} onValueChange={(value) => handleStatusChange(member, value)}>
                                      <SelectTrigger className="w-[100px] h-8"><SelectValue /></SelectTrigger>
                                      <SelectContent>
                                        <SelectItem value="active">Aktif</SelectItem>
                                        <SelectItem value="inactive">Tidak Aktif</SelectItem>
                                        <SelectItem value="suspended">Ditangguhkan</SelectItem>
                                      </SelectContent>
                                    </Select>
                                    <Button variant="ghost" size="icon" onClick={() => setMemberToDelete(member)} className="text-destructive hover:text-destructive">
                                      <Trash2 size={16} />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>

                      {filteredMembers.length > itemsPerPage && (
                        <div className="flex items-center justify-between border-t pt-4">
                          <div className="text-sm text-muted-foreground">
                            Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredMembers.length)} dari {filteredMembers.length} anggota
                          </div>
                          <div className="flex items-center gap-2">
                            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
                              <ChevronLeft className="h-4 w-4" /> Sebelumnya
                            </Button>
                            <span className="text-sm font-medium mx-2">Halaman {currentPage} dari {totalPages}</span>
                            <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}>
                              Selanjutnya <ChevronRight className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* ===== VOLUNTEER TAB ===== */}
            <TabsContent value="volunteers">
              {/* Registration Control Banner */}
              <Card className="mb-6 border-primary/30 bg-primary/5">
                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-foreground">Status Pendaftaran Volunteer:</span>
                      <Badge variant={isVolunteerOpen ? "default" : "secondary"}>
                        {isVolunteerOpen ? "Sedang Dibuka" : "Ditutup"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {isVolunteerOpen 
                        ? "Pengunjung dapat melihat formulir dan mendaftar menjadi volunteer."
                        : "Pendaftaran volunteer ditutup, form pendaftaran disembunyikan bagi publik."}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-muted-foreground font-medium">Buka Pendaftaran</span>
                    <Switch
                      checked={isVolunteerOpen}
                      onCheckedChange={(checked) => {
                        updateSetting.mutate(
                          { key: "volunteer_registration_open", value: checked ? "true" : "false" },
                          {
                            onSuccess: () => {
                              toast({
                                title: checked ? "Pendaftaran Dibuka" : "Pendaftaran Ditutup",
                                description: `Status pendaftaran volunteer berhasil ${checked ? "dibuka" : "ditutup"}.`,
                              });
                            },
                          }
                        );
                      }}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Volunteer Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Users className="h-5 w-5 text-primary" />
                      <div>
                        <p className="text-2xl font-bold">{volStats.total}</p>
                        <p className="text-xs text-muted-foreground">Total Pendaftar</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <Clock className="h-5 w-5 text-yellow-500" />
                      <div>
                        <p className="text-2xl font-bold">{volStats.pending}</p>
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
                        <p className="text-2xl font-bold">{volStats.accepted}</p>
                        <p className="text-xs text-muted-foreground">Diterima</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center gap-2">
                      <X className="h-5 w-5 text-destructive" />
                      <div>
                        <p className="text-2xl font-bold">{volStats.rejected}</p>
                        <p className="text-xs text-muted-foreground">Ditolak</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Volunteer Filters */}
              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
                  <Input
                    placeholder="Cari nama atau email volunteer..."
                    value={volSearchQuery}
                    onChange={(e) => setVolSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={volStatusFilter} onValueChange={setVolStatusFilter}>
                  <SelectTrigger className="w-full md:w-48">
                    <SelectValue placeholder="Filter status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua Status</SelectItem>
                    <SelectItem value="pending">Menunggu</SelectItem>
                    <SelectItem value="accepted">Diterima</SelectItem>
                    <SelectItem value="rejected">Ditolak</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Volunteer List */}
              {volLoading ? (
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
              ) : filteredVolunteers.length === 0 ? (
                <Card className="p-12 text-center">
                  <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">
                    {volSearchQuery || volStatusFilter !== "all" ? "Volunteer tidak ditemukan" : "Belum ada pendaftar"}
                  </h3>
                </Card>
              ) : (
                <div className="space-y-4">
                  {filteredVolunteers.map((volunteer, index) => (
                    <motion.div
                      key={volunteer.id}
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
                                  <h3 className="font-semibold text-foreground text-lg">{volunteer.name}</h3>
                                  <p className="text-sm text-muted-foreground">
                                    {format(new Date(volunteer.created_at), "dd MMMM yyyy, HH:mm", { locale: idLocale })}
                                  </p>
                                </div>
                                {getVolStatusBadge(volunteer.status)}
                              </div>
                              <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                                <a href={`mailto:${volunteer.email}`} className="flex items-center gap-1 hover:text-primary">
                                  <Mail size={14} /> {volunteer.email}
                                </a>
                                <a href={`https://wa.me/${volunteer.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 hover:text-primary">
                                  <Phone size={14} /> {volunteer.whatsapp}
                                </a>
                              </div>
                              {volunteer.member_id && (
                                <p className="text-sm text-muted-foreground">
                                  ID Anggota: <span className="font-medium text-foreground">{volunteer.member_id}</span>
                                </p>
                              )}
                              {volunteer.cv_url && (
                                <a href={volunteer.cv_url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm text-primary hover:underline">
                                  <FileText size={14} /> Lihat CV <ExternalLink size={12} />
                                </a>
                              )}
                            </div>
                            <div className="flex flex-col gap-2">
                              <Select value={volunteer.status} onValueChange={(value) => updateVolStatus.mutate({ id: volunteer.id, status: value })}>
                                <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="pending">Menunggu</SelectItem>
                                  <SelectItem value="accepted">Terima</SelectItem>
                                  <SelectItem value="rejected">Tolak</SelectItem>
                                </SelectContent>
                              </Select>
                              <Button variant="outline" size="sm" onClick={() => setDeletingVolunteer(volunteer)} className="text-destructive hover:text-destructive">
                                <Trash2 className="mr-2 h-4 w-4" /> Hapus
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </section>

      {/* View Card Dialog */}
      <Dialog open={!!viewCardMember} onOpenChange={() => setViewCardMember(null)}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Kartu Anggota Digital</DialogTitle>
          </DialogHeader>
          {viewCardMember && <DigitalMemberCard member={viewCardMember} />}
        </DialogContent>
      </Dialog>

      {/* Delete Member Confirmation */}
      <DeleteConfirmDialog
        open={!!memberToDelete}
        onClose={() => setMemberToDelete(null)}
        onConfirm={handleDelete}
        title="Hapus Anggota"
        description={`Apakah Anda yakin ingin menghapus anggota "${memberToDelete?.full_name}"?`}
        isDeleting={deleteMember.isPending}
      />

      {/* Delete Volunteer Confirmation */}
      <DeleteConfirmDialog
        open={!!deletingVolunteer}
        onClose={() => setDeletingVolunteer(null)}
        onConfirm={handleVolDelete}
        title="Hapus Volunteer"
        description={`Apakah Anda yakin ingin menghapus data volunteer "${deletingVolunteer?.name}"?`}
        isDeleting={deleteVolunteer.isPending}
      />

      <Footer />
    </div>
  );
};

export default AdminMembers;

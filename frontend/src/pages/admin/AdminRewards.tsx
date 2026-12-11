import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { 
  ArrowLeft, Award, Users, TrendingUp, Gift, Search, Plus, Minus,
  Edit, Trash2, Sparkles, BookOpen, Library, Heart, HeartHandshake,
  Flame, Trophy, Medal
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import { useMembers } from "@/hooks/useMembers";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { 
  useBadges, 
  useAddPoints, 
  useCreateBadge, 
  useUpdateBadge, 
  useDeleteBadge, 
  Badge as BadgeType,
  getLevelColor, 
  getLevelLabel 
} from "@/hooks/useRewards";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const AdminRewards = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMemberId, setSelectedMemberId] = useState<string | null>(null);
  const [pointsToAdd, setPointsToAdd] = useState("");
  const [pointsDescription, setPointsDescription] = useState("");
  const [isAddMode, setIsAddMode] = useState(true);

  const { members } = useMembers();
  const { data: leaderboard = [] } = useLeaderboard(100);
  const { data: badges = [] } = useBadges();
  const addPoints = useAddPoints();
  const createBadge = useCreateBadge();
  const updateBadge = useUpdateBadge();
  const deleteBadge = useDeleteBadge();

  // Badge CRUD states
  const [badgeDialogOpen, setBadgeDialogOpen] = useState(false);
  const [editingBadge, setEditingBadge] = useState<BadgeType | null>(null);
  const [badgeToDelete, setBadgeToDelete] = useState<BadgeType | null>(null);
  const [badgeForm, setBadgeForm] = useState({
    code: "",
    name: "",
    description: "",
    icon: "award",
    requirement_type: "checkin",
    requirement_value: 1,
    points_reward: 50,
  });

  // Get stats
  const { data: stats } = useQuery({
    queryKey: ["reward-stats"],
    queryFn: async () => {
      const { data: totalPoints } = await supabase
        .from("member_points")
        .select("total_points");
      
      const { data: totalBadges } = await supabase
        .from("member_badges")
        .select("id");

      const { data: todayCheckins } = await supabase
        .from("point_transactions")
        .select("id")
        .eq("transaction_type", "checkin")
        .gte("created_at", new Date().toISOString().split("T")[0]);

      return {
        totalPointsGiven: totalPoints?.reduce((sum, p) => sum + (p.total_points || 0), 0) || 0,
        totalBadgesAwarded: totalBadges?.length || 0,
        todayCheckins: todayCheckins?.length || 0,
        activeMembersWithPoints: totalPoints?.length || 0,
      };
    },
  });

  const filteredMembers = members.filter(
    (m) =>
      m.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.member_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleAddPoints = async () => {
    if (!selectedMemberId || !pointsToAdd) return;

    const points = isAddMode ? parseInt(pointsToAdd) : -parseInt(pointsToAdd);
    
    await addPoints.mutateAsync({
      memberId: selectedMemberId,
      points,
      type: "admin_adjustment",
      description: pointsDescription || (isAddMode ? "Penambahan poin manual" : "Pengurangan poin manual"),
    });

    setPointsToAdd("");
    setPointsDescription("");
    setSelectedMemberId(null);
  };

  const handleOpenCreateBadge = () => {
    setEditingBadge(null);
    setBadgeForm({
      code: "",
      name: "",
      description: "",
      icon: "award",
      requirement_type: "checkin",
      requirement_value: 1,
      points_reward: 50,
    });
    setBadgeDialogOpen(true);
  };

  const handleOpenEditBadge = (badge: BadgeType) => {
    setEditingBadge(badge);
    setBadgeForm({
      code: badge.code,
      name: badge.name,
      description: badge.description || "",
      icon: badge.icon || "award",
      requirement_type: badge.requirement_type,
      requirement_value: badge.requirement_value,
      points_reward: badge.points_reward,
    });
    setBadgeDialogOpen(true);
  };

  const handleSaveBadge = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingBadge) {
      await updateBadge.mutateAsync({
        id: editingBadge.id,
        name: badgeForm.name,
        description: badgeForm.description,
        icon: badgeForm.icon,
        requirement_type: badgeForm.requirement_type,
        requirement_value: Number(badgeForm.requirement_value),
        points_reward: Number(badgeForm.points_reward),
      });
    } else {
      await createBadge.mutateAsync({
        code: badgeForm.code.trim().toLowerCase().replace(/\s+/g, "_"),
        name: badgeForm.name,
        description: badgeForm.description,
        icon: badgeForm.icon,
        requirement_type: badgeForm.requirement_type,
        requirement_value: Number(badgeForm.requirement_value),
        points_reward: Number(badgeForm.points_reward),
      });
    }
    setBadgeDialogOpen(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex items-center gap-4 mb-8">
          <Link to="/admin">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Kelola Reward</h1>
            <p className="text-muted-foreground">Kelola sistem poin dan badge anggota</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Total Poin</p>
                  <p className="text-2xl font-bold">{stats?.totalPointsGiven?.toLocaleString() || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center">
                  <Award className="w-5 h-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Badge Diberikan</p>
                  <p className="text-2xl font-bold">{stats?.totalBadgesAwarded || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center">
                  <Users className="w-5 h-5 text-green-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Anggota Aktif</p>
                  <p className="text-2xl font-bold">{stats?.activeMembersWithPoints || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardContent className="p-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-orange-500/20 flex items-center justify-center">
                  <Gift className="w-5 h-5 text-orange-500" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Check-in Hari Ini</p>
                  <p className="text-2xl font-bold">{stats?.todayCheckins || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Member Points Management */}
        <Card className="bg-card border-border mb-8">
          <CardHeader>
            <CardTitle>Kelola Poin Anggota</CardTitle>
            <CardDescription>Tambah atau kurangi poin anggota secara manual</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-4 mb-4">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Cari anggota..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Anggota</TableHead>
                    <TableHead>Level</TableHead>
                    <TableHead className="text-right">Total Poin</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredMembers.slice(0, 10).map((member) => {
                    const memberPoints = leaderboard.find((l) => l.member_id === member.id);
                    
                    return (
                      <TableRow key={member.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{member.full_name}</p>
                            <p className="text-sm text-muted-foreground">{member.member_id}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={`text-xs px-2 py-1 rounded-full bg-gradient-to-r ${getLevelColor(memberPoints?.level || "bronze")} text-white`}>
                            {getLevelLabel(memberPoints?.level || "bronze")}
                          </span>
                        </TableCell>
                        <TableCell className="text-right font-bold">
                          {memberPoints?.total_points?.toLocaleString() || 0}
                        </TableCell>
                        <TableCell className="text-right">
                          <Dialog>
                            <DialogTrigger asChild>
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => setSelectedMemberId(member.id)}
                              >
                                Kelola Poin
                              </Button>
                            </DialogTrigger>
                            <DialogContent>
                              <DialogHeader>
                                <DialogTitle>Kelola Poin - {member.full_name}</DialogTitle>
                              </DialogHeader>
                              <div className="space-y-4 py-4">
                                <div className="flex gap-2">
                                  <Button
                                    variant={isAddMode ? "default" : "outline"}
                                    onClick={() => setIsAddMode(true)}
                                    className="flex-1 gap-2"
                                  >
                                    <Plus className="w-4 h-4" />
                                    Tambah
                                  </Button>
                                  <Button
                                    variant={!isAddMode ? "destructive" : "outline"}
                                    onClick={() => setIsAddMode(false)}
                                    className="flex-1 gap-2"
                                  >
                                    <Minus className="w-4 h-4" />
                                    Kurangi
                                  </Button>
                                </div>
                                <div className="space-y-2">
                                  <Label>Jumlah Poin</Label>
                                  <Input
                                    type="number"
                                    placeholder="100"
                                    value={pointsToAdd}
                                    onChange={(e) => setPointsToAdd(e.target.value)}
                                  />
                                </div>
                                <div className="space-y-2">
                                  <Label>Keterangan (opsional)</Label>
                                  <Textarea
                                    placeholder="Alasan penambahan/pengurangan poin..."
                                    value={pointsDescription}
                                    onChange={(e) => setPointsDescription(e.target.value)}
                                  />
                                </div>
                              </div>
                              <DialogFooter>
                                <DialogClose asChild>
                                  <Button variant="outline">Batal</Button>
                                </DialogClose>
                                <DialogClose asChild>
                                  <Button 
                                    onClick={handleAddPoints}
                                    disabled={!pointsToAdd || addPoints.isPending}
                                    variant={isAddMode ? "default" : "destructive"}
                                  >
                                    {isAddMode ? "Tambah Poin" : "Kurangi Poin"}
                                  </Button>
                                </DialogClose>
                              </DialogFooter>
                            </DialogContent>
                          </Dialog>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        {/* Badge Definitions */}
        <Card className="bg-card border-border">
          <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <CardTitle>Daftar Badge</CardTitle>
              <CardDescription>Kelola dan sesuaikan badge penghargaan yang tersedia dalam sistem</CardDescription>
            </div>
            <Button onClick={handleOpenCreateBadge} className="gap-2 self-start sm:self-auto">
              <Plus className="w-4 h-4" />
              Tambah Badge
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {badges.map((badge) => (
                <div 
                  key={badge.id}
                  className="p-4 rounded-lg border bg-muted/40 hover:bg-muted/60 transition-colors flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
                        <Award className="w-5 h-5 text-primary" />
                      </div>
                      <Badge variant="outline" className="text-xs">
                        +{badge.points_reward} poin
                      </Badge>
                    </div>
                    <div>
                      <p className="font-semibold text-foreground text-sm">{badge.name}</p>
                      <p className="text-xs text-muted-foreground font-mono mt-0.5">Code: {badge.code}</p>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2">{badge.description}</p>
                    <p className="text-xs text-muted-foreground mt-2 font-medium">
                      Syarat: {badge.requirement_type} ≥ {badge.requirement_value}
                    </p>
                  </div>

                  <div className="flex items-center justify-end gap-1 pt-3 mt-3 border-t border-border/50">
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-8 px-2 text-xs gap-1"
                      onClick={() => handleOpenEditBadge(badge)}
                    >
                      <Edit className="w-3.5 h-3.5" />
                      Edit
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost" 
                      className="h-8 px-2 text-xs gap-1 text-destructive hover:text-destructive"
                      onClick={() => setBadgeToDelete(badge)}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Hapus
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Modal Dialog Form Tambah / Edit Badge */}
        <Dialog open={badgeDialogOpen} onOpenChange={setBadgeDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>{editingBadge ? "Edit Badge" : "Tambah Badge Baru"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveBadge} className="space-y-4 py-2">
              {!editingBadge && (
                <div className="space-y-1.5">
                  <Label>Kode Badge (Unik, huruf kecil tanpa spasi) *</Label>
                  <Input
                    required
                    placeholder="contoh: anggota_baru, rajin_membaca"
                    value={badgeForm.code}
                    onChange={(e) => setBadgeForm({ ...badgeForm, code: e.target.value })}
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <Label>Nama Badge *</Label>
                <Input
                  required
                  placeholder="contoh: Pembaca Aktif"
                  value={badgeForm.name}
                  onChange={(e) => setBadgeForm({ ...badgeForm, name: e.target.value })}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Deskripsi Badge</Label>
                <Textarea
                  placeholder="Keterangan badge..."
                  value={badgeForm.description}
                  onChange={(e) => setBadgeForm({ ...badgeForm, description: e.target.value })}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Icon</Label>
                  <Select 
                    value={badgeForm.icon} 
                    onValueChange={(val) => setBadgeForm({ ...badgeForm, icon: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih Icon" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="award">Award</SelectItem>
                      <SelectItem value="sparkles">Sparkles</SelectItem>
                      <SelectItem value="book-open">Book Open</SelectItem>
                      <SelectItem value="library">Library</SelectItem>
                      <SelectItem value="heart">Heart</SelectItem>
                      <SelectItem value="heart-handshake">Heart Handshake</SelectItem>
                      <SelectItem value="flame">Flame</SelectItem>
                      <SelectItem value="trophy">Trophy</SelectItem>
                      <SelectItem value="medal">Medal</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Reward Poin</Label>
                  <Input
                    type="number"
                    min="0"
                    value={badgeForm.points_reward}
                    onChange={(e) => setBadgeForm({ ...badgeForm, points_reward: parseInt(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label>Tipe Syarat</Label>
                  <Select 
                    value={badgeForm.requirement_type} 
                    onValueChange={(val) => setBadgeForm({ ...badgeForm, requirement_type: val })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Tipe Syarat" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="checkin">Check-in</SelectItem>
                      <SelectItem value="streak">Streak Hari</SelectItem>
                      <SelectItem value="points">Total Poin</SelectItem>
                      <SelectItem value="donate">Donasi Buku</SelectItem>
                      <SelectItem value="volunteer">Volunteer</SelectItem>
                      <SelectItem value="tenure_days">Lama Anggota (Hari)</SelectItem>
                      <SelectItem value="special">Spesial / Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>Nilai Target Syarat</Label>
                  <Input
                    type="number"
                    min="1"
                    value={badgeForm.requirement_value}
                    onChange={(e) => setBadgeForm({ ...badgeForm, requirement_value: parseInt(e.target.value) || 1 })}
                  />
                </div>
              </div>
              <DialogFooter className="pt-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setBadgeDialogOpen(false)}
                >
                  Batal
                </Button>
                <Button 
                  type="submit" 
                  disabled={createBadge.isPending || updateBadge.isPending}
                >
                  {createBadge.isPending || updateBadge.isPending ? "Menyimpan..." : "Simpan Badge"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Konfirmasi Hapus Badge */}
        <DeleteConfirmDialog
          open={!!badgeToDelete}
          onClose={() => setBadgeToDelete(null)}
          onConfirm={async () => {
            if (badgeToDelete) {
              await deleteBadge.mutateAsync(badgeToDelete.id);
              setBadgeToDelete(null);
            }
          }}
          title="Hapus Badge"
          description={`Apakah Anda yakin ingin menghapus badge "${badgeToDelete?.name}"? Tindakan ini tidak dapat dibatalkan.`}
          isDeleting={deleteBadge.isPending}
        />
      </div>
    </div>
  );
};

export default AdminRewards;

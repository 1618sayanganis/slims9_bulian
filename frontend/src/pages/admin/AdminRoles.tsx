import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowLeft, Shield, UserCog, Eye, Plus, Trash2, Loader2, UserPlus, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/contexts/AuthContext";
import { Database } from "@/integrations/supabase/types";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";

type AppRole = Database["public"]["Enums"]["app_role"];

interface UserRole {
  id: string;
  user_id: string;
  role: AppRole;
  created_at: string;
  email?: string;
}

const roleDescriptions: Record<AppRole, { label: string; description: string; icon: React.ReactNode; color: string }> = {
  super_admin: {
    label: "Super Admin",
    description: "Akses penuh ke semua fitur termasuk manajemen user dan role",
    icon: <Shield className="h-5 w-5" />,
    color: "destructive",
  },
  admin: {
    label: "Admin",
    description: "Kelola semua konten: fasilitas, program, buku, artikel",
    icon: <UserCog className="h-5 w-5" />,
    color: "default",
  },
  operator: {
    label: "Operator",
    description: "Kelola booking fasilitas dan data anggota",
    icon: <Eye className="h-5 w-5" />,
    color: "secondary",
  },
  user: {
    label: "User",
    description: "Pengguna biasa tanpa akses admin",
    icon: <Eye className="h-5 w-5" />,
    color: "outline",
  },
};

const AdminRoles = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState<AppRole>("operator");
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserRole | null>(null);

  // Check if current user is super_admin
  const { data: isSuperAdmin } = useQuery({
    queryKey: ["is-super-admin"],
    queryFn: async () => {
      const { data } = await supabase.rpc("is_super_admin");
      return data || false;
    },
  });

  // Get all user roles with emails via edge function
  const { data: userRoles = [], isLoading } = useQuery({
    queryKey: ["user-roles-with-emails"],
    queryFn: async () => {
      const { data: { session } } = await supabase.auth.getSession();
      const res = await supabase.functions.invoke("manage-users", {
        body: { action: "list-users" },
      });
      if (res.error) throw new Error(res.error.message);
      return res.data as UserRole[];
    },
    enabled: !!isSuperAdmin,
  });

  const createUser = useMutation({
    mutationFn: async ({ email, password, role }: { email: string; password: string; role: AppRole }) => {
      const res = await supabase.functions.invoke("manage-users", {
        body: { action: "create-user", email, password, role },
      });
      if (res.error) throw new Error(res.error.message);
      if (res.data?.error) throw new Error(res.data.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-roles-with-emails"] });
      toast({ title: "Berhasil", description: "User baru berhasil dibuat dan role ditetapkan." });
      setCreateDialogOpen(false);
      setNewEmail("");
      setNewPassword("");
      setNewRole("operator");
    },
    onError: (error) => {
      toast({ title: "Gagal", description: error.message, variant: "destructive" });
    },
  });

  const addRole = useMutation({
    mutationFn: async ({ email, role }: { email: string; role: AppRole }) => {
      const res = await supabase.functions.invoke("manage-users", {
        body: { action: "add-role", email, role },
      });
      if (res.error) throw new Error(res.error.message);
      if (res.data?.error) throw new Error(res.data.error);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-roles-with-emails"] });
      toast({ title: "Berhasil", description: "Role user berhasil ditambahkan." });
      setAddDialogOpen(false);
      setNewEmail("");
      setNewRole("operator");
    },
    onError: (error) => {
      toast({ title: "Gagal", description: error.message, variant: "destructive" });
    },
  });

  const updateRole = useMutation({
    mutationFn: async ({ id, role }: { id: string; role: AppRole }) => {
      const { error } = await supabase
        .from("user_roles")
        .update({ role })
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-roles-with-emails"] });
      toast({ title: "Berhasil", description: "Role user berhasil diperbarui." });
    },
    onError: () => {
      toast({ title: "Gagal", description: "Anda tidak memiliki akses untuk mengubah role.", variant: "destructive" });
    },
  });

  const deleteRole = useMutation({
    mutationFn: async (id: string) => {
      const res = await supabase.functions.invoke("manage-users", {
        body: { action: "delete-role", id },
      });
      if (res.error) throw new Error(res.error.message);
      if (res.data?.error) throw new Error(res.data.error);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user-roles-with-emails"] });
      toast({ title: "Berhasil", description: "Role user berhasil dihapus." });
      setDeleteTarget(null);
    },
    onError: () => {
      toast({ title: "Gagal", description: "Gagal menghapus role.", variant: "destructive" });
    },
  });

  const getRoleBadgeVariant = (role: AppRole) => {
    switch (role) {
      case "super_admin": return "destructive" as const;
      case "admin": return "default" as const;
      case "operator": return "secondary" as const;
      default: return "outline" as const;
    }
  };

  if (!isSuperAdmin) {
    return (
      <div className="min-h-screen bg-background p-6">
        <div className="max-w-4xl mx-auto text-center py-20">
          <Shield className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">Akses Ditolak</h1>
          <p className="text-muted-foreground mb-4">
            Hanya Super Admin yang dapat mengakses halaman manajemen role.
          </p>
          <Link to="/admin">
            <Button>Kembali ke Dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Link to="/admin">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div>
              <h1 className="text-3xl font-bold">Manajemen Akses</h1>
              <p className="text-muted-foreground">Kelola role dan permission user</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Buat User Baru
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Buat User Baru</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="create-email" className="flex items-center gap-2">
                      <Mail size={16} />
                      Email
                    </Label>
                    <Input
                      id="create-email"
                      type="email"
                      placeholder="Masukkan email user baru"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="create-password">Password</Label>
                    <Input
                      id="create-password"
                      type="password"
                      placeholder="Minimal 6 karakter"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Select value={newRole} onValueChange={(v: AppRole) => setNewRole(v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="super_admin">Super Admin</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="operator">Operator</SelectItem>
                        <SelectItem value="user">User</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      {roleDescriptions[newRole].description}
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setCreateDialogOpen(false)}>
                    Batal
                  </Button>
                  <Button
                    onClick={() => createUser.mutate({ email: newEmail, password: newPassword, role: newRole })}
                    disabled={!newEmail || newPassword.length < 6 || createUser.isPending}
                  >
                    {createUser.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4 mr-2" />
                    )}
                    Buat User
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
              <DialogTrigger asChild>
                <Button>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Tambah Role
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Tambah Role User</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="flex items-center gap-2">
                      <Mail size={16} />
                      Email User
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="Masukkan email user yang sudah terdaftar"
                      value={newEmail}
                      onChange={(e) => setNewEmail(e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">
                      User harus sudah memiliki akun terlebih dahulu.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label>Role</Label>
                    <Select value={newRole} onValueChange={(v: AppRole) => setNewRole(v)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="super_admin">Super Admin</SelectItem>
                        <SelectItem value="admin">Admin</SelectItem>
                        <SelectItem value="operator">Operator</SelectItem>
                        <SelectItem value="user">User</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      {roleDescriptions[newRole].description}
                    </p>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
                    Batal
                  </Button>
                  <Button
                    onClick={() => addRole.mutate({ email: newEmail, role: newRole })}
                    disabled={!newEmail || addRole.isPending}
                  >
                    {addRole.isPending ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Plus className="h-4 w-4 mr-2" />
                    )}
                    Tambah
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Role Descriptions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          {(["super_admin", "admin", "operator"] as AppRole[]).map((role) => (
            <motion.div
              key={role}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    {roleDescriptions[role].icon}
                    {roleDescriptions[role].label}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">
                    {roleDescriptions[role].description}
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* User Roles Table */}
        <Card>
          <CardHeader>
            <CardTitle>Daftar User dengan Role</CardTitle>
            <CardDescription>
              {userRoles.length} user memiliki role khusus dalam sistem
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin" />
              </div>
            ) : userRoles.length === 0 ? (
              <p className="text-center text-muted-foreground py-8">
                Belum ada user dengan role khusus
              </p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Tanggal Ditambahkan</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userRoles.map((userRole) => (
                    <TableRow key={userRole.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="font-medium">{userRole.email || "Unknown"}</span>
                          {userRole.user_id === user?.id && (
                            <Badge variant="outline" className="text-xs">Anda</Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Select
                          value={userRole.role}
                          onValueChange={(value: AppRole) =>
                            updateRole.mutate({ id: userRole.id, role: value })
                          }
                          disabled={userRole.user_id === user?.id}
                        >
                          <SelectTrigger className="w-[140px]">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="super_admin">Super Admin</SelectItem>
                            <SelectItem value="admin">Admin</SelectItem>
                            <SelectItem value="operator">Operator</SelectItem>
                            <SelectItem value="user">User</SelectItem>
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell>
                        {new Date(userRole.created_at).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setDeleteTarget(userRole)}
                          disabled={userRole.user_id === user?.id}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Delete Confirmation */}
        <DeleteConfirmDialog
          open={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => deleteTarget && deleteRole.mutate(deleteTarget.id)}
          title="Hapus Role User"
          description={`Yakin ingin menghapus role "${deleteTarget?.role}" dari user ${deleteTarget?.email}? User akan kehilangan akses admin.`}
          isDeleting={deleteRole.isPending}
        />
      </div>
    </div>
  );
};

export default AdminRoles;

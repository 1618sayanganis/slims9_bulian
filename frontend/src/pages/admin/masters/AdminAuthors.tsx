import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Edit, Trash2, Search, UserCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Author, AuthorFormData, useAuthors } from "@/hooks/useAuthors";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import AuthorForm from "@/components/admin/masters/AuthorForm";

const AdminAuthors = () => {
    const { authors, isLoading, createAuthor, updateAuthor, deleteAuthor } = useAuthors();
    const [searchQuery, setSearchQuery] = useState("");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingAuthor, setEditingAuthor] = useState<Author | null>(null);
    const [deletingAuthor, setDeletingAuthor] = useState<Author | null>(null);

    const filteredAuthors = authors.filter((author) =>
        author.author_name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleCreate = async (data: AuthorFormData) => {
        await createAuthor.mutateAsync(data);
        setIsFormOpen(false);
    };

    const handleUpdate = async (data: AuthorFormData) => {
        if (editingAuthor) {
            await updateAuthor.mutateAsync({ id: editingAuthor.id, ...data });
            setEditingAuthor(null);
        }
    };

    const handleDelete = async () => {
        if (deletingAuthor) {
            await deleteAuthor.mutateAsync(deletingAuthor.id);
            setDeletingAuthor(null);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground mb-2 inline-block">
                            ← Kembali ke Dashboard
                        </Link>
                        <h1 className="text-3xl font-bold text-foreground">Kelola Data Penulis</h1>
                        <p className="text-muted-foreground">Master File Penulis untuk sistem SLiMS</p>
                    </div>
                    <div className="flex gap-2">
                        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Penulis
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Tambah Penulis Baru</DialogTitle>
                                    <DialogDescription>
                                        Masukkan data penulis ke dalam master file
                                    </DialogDescription>
                                </DialogHeader>
                                <AuthorForm onSubmit={handleCreate} isLoading={createAuthor.isPending} />
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                {/* Search & Stats */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <Card className="md:col-span-3 h-full">
                        <div className="p-4 flex items-center h-full">
                            <Search className="text-muted-foreground mr-3" size={20} />
                            <Input
                                placeholder="Cari nama penulis..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="border-0 shadow-none focus-visible:ring-0 px-0"
                            />
                        </div>
                    </Card>
                    <Card className="bg-primary text-primary-foreground">
                        <CardContent className="p-4 flex items-center gap-4 h-full">
                            <UserCheck className="h-8 w-8 opacity-80" />
                            <div>
                                <p className="text-sm font-medium opacity-80">Total Penulis</p>
                                <p className="text-3xl font-bold">{authors.length}</p>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* List */}
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead className="w-[80px]">No</TableHead>
                                    <TableHead>Nama Penulis</TableHead>
                                    <TableHead>Tahun</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    TableRowSkeleton(5)
                                ) : filteredAuthors.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                                            {searchQuery ? "Penulis tidak ditemukan" : "Belum ada data penulis tersimpan"}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredAuthors.map((author, index) => (
                                        <TableRow key={author.id}>
                                            <TableCell className="font-medium">{index + 1}</TableCell>
                                            <TableCell>{author.author_name}</TableCell>
                                            <TableCell>{author.author_year || "-"}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => setEditingAuthor(author)}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => setDeletingAuthor(author)}
                                                    >
                                                        <Trash2 className="h-4 w-4 text-destructive" />
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </Card>
            </div>

            {/* Edit Dialog */}
            <Dialog open={!!editingAuthor} onOpenChange={() => setEditingAuthor(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Penulis</DialogTitle>
                        <DialogDescription>Perbarui data penulis</DialogDescription>
                    </DialogHeader>
                    {editingAuthor && (
                        <AuthorForm
                            initialData={editingAuthor}
                            onSubmit={handleUpdate}
                            isLoading={updateAuthor.isPending}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirm */}
            <DeleteConfirmDialog
                open={!!deletingAuthor}
                onClose={() => setDeletingAuthor(null)}
                onConfirm={handleDelete}
                title="Hapus Penulis"
                description={`Apakah Anda yakin ingin menghapus penulis "${deletingAuthor?.author_name}"? Data yang terhapus tidak dapat dikembalikan.`}
                isDeleting={deleteAuthor.isPending}
            />
        </div>
    );
};

const TableRowSkeleton = (count: number) => {
    return Array(count).fill(0).map((_, i) => (
        <TableRow key={i}>
            <TableCell><div className="h-4 w-4 bg-muted animate-pulse rounded" /></TableCell>
            <TableCell><div className="h-4 w-48 bg-muted animate-pulse rounded" /></TableCell>
            <TableCell><div className="h-4 w-24 bg-muted animate-pulse rounded" /></TableCell>
            <TableCell><div className="h-6 w-16 bg-muted animate-pulse rounded ml-auto" /></TableCell>
        </TableRow>
    ));
};

export default AdminAuthors;

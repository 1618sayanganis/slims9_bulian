import { useState } from "react";
import { Plus, Edit, Trash2, Search, Building } from "lucide-react";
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
import { Publisher, PublisherFormData, usePublishers } from "@/hooks/usePublishers";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import PublisherForm from "@/components/admin/masters/PublisherForm";

const AdminPublishers = () => {
    const { publishers, isLoading, createPublisher, updatePublisher, deletePublisher } = usePublishers();
    const [searchQuery, setSearchQuery] = useState("");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingPublisher, setEditingPublisher] = useState<Publisher | null>(null);
    const [deletingPublisher, setDeletingPublisher] = useState<Publisher | null>(null);

    const filteredPublishers = publishers.filter((publisher) =>
        publisher.publisher_name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleCreate = async (data: PublisherFormData) => {
        await createPublisher.mutateAsync(data);
        setIsFormOpen(false);
    };

    const handleUpdate = async (data: PublisherFormData) => {
        if (editingPublisher) {
            await updatePublisher.mutateAsync({ id: editingPublisher.id, ...data });
            setEditingPublisher(null);
        }
    };

    const handleDelete = async () => {
        if (deletingPublisher) {
            await deletePublisher.mutateAsync(deletingPublisher.id);
            setDeletingPublisher(null);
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
                        <h1 className="text-3xl font-bold text-foreground">Kelola Data Penerbit</h1>
                        <p className="text-muted-foreground">Master File Penerbit untuk sistem SLiMS</p>
                    </div>
                    <div className="flex gap-2">
                        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Penerbit
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Tambah Penerbit Baru</DialogTitle>
                                    <DialogDescription>
                                        Masukkan data penerbit ke dalam master file
                                    </DialogDescription>
                                </DialogHeader>
                                <PublisherForm onSubmit={handleCreate} isLoading={createPublisher.isPending} />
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
                                placeholder="Cari nama penerbit..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="border-0 shadow-none focus-visible:ring-0 px-0"
                            />
                        </div>
                    </Card>
                    <Card className="bg-primary text-primary-foreground">
                        <CardContent className="p-4 flex items-center gap-4 h-full">
                            <Building className="h-8 w-8 opacity-80" />
                            <div>
                                <p className="text-sm font-medium opacity-80">Total Penerbit</p>
                                <p className="text-3xl font-bold">{publishers.length}</p>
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
                                    <TableHead>Nama Penerbit</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    TableRowSkeleton(5)
                                ) : filteredPublishers.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={3} className="h-32 text-center text-muted-foreground">
                                            {searchQuery ? "Penerbit tidak ditemukan" : "Belum ada data penerbit tersimpan"}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredPublishers.map((publisher, index) => (
                                        <TableRow key={publisher.id}>
                                            <TableCell className="font-medium">{index + 1}</TableCell>
                                            <TableCell>{publisher.publisher_name}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => setEditingPublisher(publisher)}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => setDeletingPublisher(publisher)}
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
            <Dialog open={!!editingPublisher} onOpenChange={() => setEditingPublisher(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Penerbit</DialogTitle>
                        <DialogDescription>Perbarui data penerbit</DialogDescription>
                    </DialogHeader>
                    {editingPublisher && (
                        <PublisherForm
                            initialData={editingPublisher}
                            onSubmit={handleUpdate}
                            isLoading={updatePublisher.isPending}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirm */}
            <DeleteConfirmDialog
                open={!!deletingPublisher}
                onClose={() => setDeletingPublisher(null)}
                onConfirm={handleDelete}
                title="Hapus Penerbit"
                description={`Apakah Anda yakin ingin menghapus penerbit "${deletingPublisher?.publisher_name}"? Data yang terhapus tidak dapat dikembalikan.`}
                isDeleting={deletePublisher.isPending}
            />
        </div>
    );
};

const TableRowSkeleton = (count: number) => {
    return Array(count).fill(0).map((_, i) => (
        <TableRow key={i}>
            <TableCell><div className="h-4 w-4 bg-muted animate-pulse rounded" /></TableCell>
            <TableCell><div className="h-4 w-48 bg-muted animate-pulse rounded" /></TableCell>
            <TableCell><div className="h-6 w-16 bg-muted animate-pulse rounded ml-auto" /></TableCell>
        </TableRow>
    ));
};

export default AdminPublishers;

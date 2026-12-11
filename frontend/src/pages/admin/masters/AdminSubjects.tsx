import { useState } from "react";
import { Plus, Edit, Trash2, Search, FileText } from "lucide-react";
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
import { Subject, SubjectFormData, useSubjects } from "@/hooks/useSubjects";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import SubjectForm from "@/components/admin/masters/SubjectForm";

const AdminSubjects = () => {
    const { subjects, isLoading, createSubject, updateSubject, deleteSubject } = useSubjects();
    const [searchQuery, setSearchQuery] = useState("");
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingSubject, setEditingSubject] = useState<Subject | null>(null);
    const [deletingSubject, setDeletingSubject] = useState<Subject | null>(null);

    const filteredSubjects = subjects.filter((subject) =>
        subject.subject_name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleCreate = async (data: SubjectFormData) => {
        await createSubject.mutateAsync(data);
        setIsFormOpen(false);
    };

    const handleUpdate = async (data: SubjectFormData) => {
        if (editingSubject) {
            await updateSubject.mutateAsync({ id: editingSubject.id, ...data });
            setEditingSubject(null);
        }
    };

    const handleDelete = async () => {
        if (deletingSubject) {
            await deleteSubject.mutateAsync(deletingSubject.id);
            setDeletingSubject(null);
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
                        <h1 className="text-3xl font-bold text-foreground">Kelola Data Subjek</h1>
                        <p className="text-muted-foreground">Master File Subjek/Topik untuk sistem SLiMS</p>
                    </div>
                    <div className="flex gap-2">
                        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    Tambah Subjek
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Tambah Subjek Baru</DialogTitle>
                                    <DialogDescription>
                                        Masukkan data subjek ke dalam master file
                                    </DialogDescription>
                                </DialogHeader>
                                <SubjectForm onSubmit={handleCreate} isLoading={createSubject.isPending} />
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
                                placeholder="Cari nama subjek..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="border-0 shadow-none focus-visible:ring-0 px-0"
                            />
                        </div>
                    </Card>
                    <Card className="bg-primary text-primary-foreground">
                        <CardContent className="p-4 flex items-center gap-4 h-full">
                            <FileText className="h-8 w-8 opacity-80" />
                            <div>
                                <p className="text-sm font-medium opacity-80">Total Subjek</p>
                                <p className="text-3xl font-bold">{subjects.length}</p>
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
                                    <TableHead>Nama Subjek</TableHead>
                                    <TableHead>Tipe</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    TableRowSkeleton(5)
                                ) : filteredSubjects.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={4} className="h-32 text-center text-muted-foreground">
                                            {searchQuery ? "Subjek tidak ditemukan" : "Belum ada data subjek tersimpan"}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredSubjects.map((subject, index) => (
                                        <TableRow key={subject.id}>
                                            <TableCell className="font-medium">{index + 1}</TableCell>
                                            <TableCell>{subject.subject_name}</TableCell>
                                            <TableCell>{subject.subject_type || "-"}</TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => setEditingSubject(subject)}
                                                    >
                                                        <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="icon"
                                                        onClick={() => setDeletingSubject(subject)}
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
            <Dialog open={!!editingSubject} onOpenChange={() => setEditingSubject(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Subjek</DialogTitle>
                        <DialogDescription>Perbarui data subjek</DialogDescription>
                    </DialogHeader>
                    {editingSubject && (
                        <SubjectForm
                            initialData={editingSubject}
                            onSubmit={handleUpdate}
                            isLoading={updateSubject.isPending}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* Delete Confirm */}
            <DeleteConfirmDialog
                open={!!deletingSubject}
                onClose={() => setDeletingSubject(null)}
                onConfirm={handleDelete}
                title="Hapus Subjek"
                description={`Apakah Anda yakin ingin menghapus subjek "${deletingSubject?.subject_name}"? Data yang terhapus tidak dapat dikembalikan.`}
                isDeleting={deleteSubject.isPending}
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

export default AdminSubjects;

import { useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useBookLoans, useReturnLoan } from "@/hooks/useBookLoans";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";

const AdminReturns = () => {
    const { data: loans = [], isLoading } = useBookLoans();
    const returnLoan = useReturnLoan();
    const [searchQuery, setSearchQuery] = useState("");
    const [returningLoanId, setReturningLoanId] = useState<{ id: string, memberId: string } | null>(null);

    const activeLoans = loans.filter((loan) => loan.status === "borrowed" || loan.status === "overdue");

    const filteredLoans = activeLoans.filter((loan) => {
        const searchLower = searchQuery.toLowerCase();
        return (
            (loan.book?.title?.toLowerCase() || "").includes(searchLower) ||
            (loan.member?.full_name?.toLowerCase() || "").includes(searchLower) ||
            (loan.member?.member_id?.toLowerCase() || "").includes(searchLower)
        );
    });

    const handleReturn = async () => {
        if (returningLoanId) {
            await returnLoan.mutateAsync({
                loanId: returningLoanId.id,
                memberId: returningLoanId.memberId
            });
            setReturningLoanId(null);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-7xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="mb-8">
                    <Link to="/admin/sirkulasi" className="text-sm text-muted-foreground hover:text-foreground mb-2 inline-block">
                        ← Kembali ke Dashboard Sirkulasi
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">Pengembalian Buku</h1>
                    <p className="text-muted-foreground">Data buku yang sedang dipinjam oleh anggota</p>
                </div>

                {/* Search */}
                <Card className="mb-6">
                    <div className="p-4 flex items-center h-full">
                        <Search className="text-muted-foreground mr-3" size={20} />
                        <Input
                            placeholder="Cari nama anggota, ID anggota, atau judul buku..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="border-0 shadow-none focus-visible:ring-0 px-0"
                        />
                    </div>
                </Card>

                {/* List */}
                <Card className="overflow-hidden">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Anggota</TableHead>
                                    <TableHead>Buku</TableHead>
                                    <TableHead>Tgl Pinjam</TableHead>
                                    <TableHead>Batas Kembali</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Aksi</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoading ? (
                                    TableRowSkeleton(5)
                                ) : filteredLoans.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-32 text-center text-muted-foreground">
                                            {searchQuery ? "Tidak ada data peminjaman yang cocok" : "Tidak ada buku yang sedang dipinjam"}
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredLoans.map((loan) => {
                                        const dueDate = new Date(loan.due_date);
                                        const now = new Date();
                                        const isOverdue = now > dueDate;

                                        return (
                                            <TableRow key={loan.id}>
                                                <TableCell>
                                                    <div className="font-medium">{loan.member?.full_name}</div>
                                                    <div className="text-xs text-muted-foreground">{loan.member?.member_id}</div>
                                                </TableCell>
                                                <TableCell>
                                                    <div className="font-medium line-clamp-1">{loan.book?.title}</div>
                                                </TableCell>
                                                <TableCell>
                                                    {format(new Date(loan.borrowed_at), "dd MMM yyyy", { locale: id })}
                                                </TableCell>
                                                <TableCell>
                                                    {format(dueDate, "dd MMM yyyy", { locale: id })}
                                                </TableCell>
                                                <TableCell>
                                                    {isOverdue ? (
                                                        <Badge variant="destructive">Terlambat</Badge>
                                                    ) : (
                                                        <Badge variant="secondary" className="bg-blue-100 text-blue-800">Dipinjam</Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <Button
                                                        variant="default"
                                                        size="sm"
                                                        onClick={() => setReturningLoanId({ id: loan.id, memberId: loan.member_id })}
                                                    >
                                                        Kembalikan
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </Card>
            </div>

            {/* Return Confirm Dialog */}
            <DeleteConfirmDialog
                open={!!returningLoanId}
                onClose={() => setReturningLoanId(null)}
                onConfirm={handleReturn}
                title="Proses Pengembalian"
                description="Apakah Anda yakin ingin menyelesaikan proses pengembalian buku ini?"
                isDeleting={returnLoan.isPending}
            />
        </div>
    );
};

const TableRowSkeleton = (count: number) => {
    return Array(count).fill(0).map((_, i) => (
        <TableRow key={i}>
            <TableCell><div className="h-4 w-32 bg-muted animate-pulse rounded" /></TableCell>
            <TableCell><div className="h-4 w-48 bg-muted animate-pulse rounded" /></TableCell>
            <TableCell><div className="h-4 w-24 bg-muted animate-pulse rounded" /></TableCell>
            <TableCell><div className="h-4 w-24 bg-muted animate-pulse rounded" /></TableCell>
            <TableCell><div className="h-6 w-20 bg-muted animate-pulse rounded" /></TableCell>
            <TableCell><div className="h-8 w-24 bg-muted animate-pulse rounded ml-auto" /></TableCell>
        </TableRow>
    ));
};

export default AdminReturns;

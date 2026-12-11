import { BookUp, BookDown, Users, AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { useBookLoans } from "@/hooks/useBookLoans";

const AdminCirculation = () => {
    const { data: loans = [], isLoading } = useBookLoans();

    const activeLoans = loans.filter((loan) => loan.status === "borrowed" || loan.status === "overdue");
    const overdueLoans = loans.filter((loan) => {
        if (loan.status === "returned") return false;
        const dueDate = new Date(loan.due_date);
        const now = new Date();
        return now > dueDate;
    });
    const completedLoans = loans.filter((loan) => loan.status === "returned");

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground">Sirkulasi SLiMS</h1>
                        <p className="text-muted-foreground">Dashboard peminjaman dan pengembalian koleksi</p>
                    </div>
                </div>

                {/* Action Shortcuts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                    <Link
                        to="/admin/sirkulasi/peminjaman"
                        className="flex items-center gap-4 p-6 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors shadow-sm"
                    >
                        <div className="p-4 rounded-full bg-blue-500/10">
                            <BookUp className="h-8 w-8 text-blue-500" />
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold">Mulai Peminjaman</h3>
                            <p className="text-muted-foreground">Catat transaksi peminjaman buku baru</p>
                        </div>
                    </Link>

                    <Link
                        to="/admin/sirkulasi/pengembalian"
                        className="flex items-center gap-4 p-6 rounded-xl border border-border bg-card hover:bg-muted/50 transition-colors shadow-sm"
                    >
                        <div className="p-4 rounded-full bg-green-500/10">
                            <BookDown className="h-8 w-8 text-green-500" />
                        </div>
                        <div>
                            <h3 className="text-xl font-semibold">Pengembalian</h3>
                            <p className="text-muted-foreground">Proses pengembalian buku dari anggota</p>
                        </div>
                    </Link>
                </div>

                {/* Stats */}
                <h2 className="text-xl font-bold mb-4">Statistik Sirkulasi</h2>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                    <Card>
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 rounded-full bg-blue-500/10">
                                <BookUp className="h-6 w-6 text-blue-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground font-medium">Sedang Dipinjam</p>
                                <h3 className="text-2xl font-bold">{activeLoans.length}</h3>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 rounded-full bg-red-500/10">
                                <AlertTriangle className="h-6 w-6 text-red-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground font-medium">Terlambat (Overdue)</p>
                                <h3 className="text-2xl font-bold">{overdueLoans.length}</h3>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 rounded-full bg-green-500/10">
                                <BookDown className="h-6 w-6 text-green-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground font-medium">Selesai Dikembalikan</p>
                                <h3 className="text-2xl font-bold">{completedLoans.length}</h3>
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardContent className="p-6 flex items-center gap-4">
                            <div className="p-3 rounded-full bg-purple-500/10">
                                <Users className="h-6 w-6 text-purple-500" />
                            </div>
                            <div>
                                <p className="text-sm text-muted-foreground font-medium">Total Transaksi</p>
                                <h3 className="text-2xl font-bold">{loans.length}</h3>
                            </div>
                        </CardContent>
                    </Card>
                </div>

            </div>
        </div>
    );
};

export default AdminCirculation;

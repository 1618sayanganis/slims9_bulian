import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useCreateLoan } from "@/hooks/useBookLoans";
import { useBooks } from "@/hooks/useBooks";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

const AdminLoans = () => {
    const navigate = useNavigate();
    const createLoan = useCreateLoan();
    const { books, isLoading: isLoadingBooks } = useBooks({ pageSize: 1000 });

    const [memberId, setMemberId] = useState("");
    const [bookId, setBookId] = useState("");

    const { data: members, isLoading: isLoadingMembers } = useQuery({
        queryKey: ["members_list"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("members")
                .select("id, full_name, member_id")
                .eq("status", "active")
                .order("full_name");
            if (error) throw error;
            return data;
        },
    });

    const availableBooks = books.filter(b => b.stock > 0);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!memberId || !bookId) {
            toast.error("Harap pilih anggota dan buku!");
            return;
        }

        try {
            await createLoan.mutateAsync({
                memberId,
                bookId,
            });
            // Refresh available books will be handled by mutation invalidate
            navigate("/admin/sirkulasi/pengembalian");
        } catch (err) {
            // Error is caught by mutation
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <div className="max-w-3xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <Link to="/admin/sirkulasi" className="text-sm text-muted-foreground hover:text-foreground mb-2 inline-block">
                        ← Kembali ke Dashboard Sirkulasi
                    </Link>
                    <h1 className="text-3xl font-bold text-foreground">Peminjaman Baru</h1>
                    <p className="text-muted-foreground">Catat transaksi peminjaman buku ke anggota aktif</p>
                </div>

                <Card>
                    <CardHeader>
                        <CardTitle>Formulir Peminjaman</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="space-y-2">
                                <Label>Pilih Anggota</Label>
                                <Select
                                    value={memberId}
                                    onValueChange={setMemberId}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder={isLoadingMembers ? "Memuat..." : "Cari/Pilih Anggota..."} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {members?.map((m) => (
                                            <SelectItem key={m.id} value={m.id}>
                                                {m.full_name} ({m.member_id})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label>Pilih Buku</Label>
                                <Select
                                    value={bookId}
                                    onValueChange={setBookId}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder={isLoadingBooks ? "Memuat..." : "Cari/Pilih Buku yang tersedia..."} />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {availableBooks.map((b) => (
                                            <SelectItem key={b.id} value={b.id}>
                                                {b.title} (Stok: {b.stock})
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="p-4 bg-muted/50 rounded-lg text-sm">
                                <p><strong>Batas Waktu:</strong> SLiMS Aturan Standar digunakan (14 hari peminjaman).</p>
                            </div>

                            <div className="flex justify-end pt-4">
                                <Button type="submit" disabled={createLoan.isPending || !memberId || !bookId}>
                                    {createLoan.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Proses Peminjaman
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default AdminLoans;

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Edit,
  Trash2,
  Book,
  Search,
  Package,
  Upload,
  RefreshCw,
  Printer,
  Tag,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  EyeOff,
  Settings,
  CheckSquare,
  Square,
  FileText,
  Layers,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useBooks, Book as BookType, BookFormData } from "@/hooks/useBooks";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import BookForm from "@/components/admin/BookForm";
import PrintBarcode from "@/components/library/PrintBarcode";
import PrintLabel from "@/components/library/PrintLabel";
import BatchPrintModal, { PrintMode } from "@/components/library/BatchPrintModal";
import PrintSettingsModal from "@/components/library/PrintSettingsModal";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { exportToCSV } from "@/lib/exportUtils";
import { useAllBooks } from "@/hooks/useBooks";

const BOOKS_PER_PAGE = 12;

const AdminBooks = () => {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<BookType | null>(null);
  const [deletingBook, setDeletingBook] = useState<BookType | null>(null);

  // Single print dialogs
  const [printingBarcodeBook, setPrintingBarcodeBook] = useState<BookType | null>(null);
  const [printingLabelBook, setPrintingLabelBook] = useState<BookType | null>(null);

  // SLiMS Batch Print Queue State
  const [selectedBookIds, setSelectedBookIds] = useState<string[]>([]);
  const [batchModalOpen, setBatchModalOpen] = useState(false);
  const [batchMode, setBatchMode] = useState<PrintMode>("barcode");
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<PrintMode>("barcode");

  const [isSyncing, setIsSyncing] = useState(false);

  const { books, totalCount, totalBooks, isLoading, createBook, updateBook, deleteBook } = useBooks({
    page: currentPage,
    pageSize: BOOKS_PER_PAGE,
    search: debouncedSearch,
  });

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const totalPages = Math.ceil(totalCount / BOOKS_PER_PAGE);

  const handleSyncSLiMS = async () => {
    setIsSyncing(true);
    try {
      const { data, error } = await supabase.functions.invoke("sync-slims-books");
      if (error) throw error;
      if (data?.success) {
        toast({
          title: "Sync Berhasil",
          description: `${data.stats.totalFetched} buku diambil, ${data.stats.inserted} diperbarui.`,
        });
      } else {
        toast({
          title: "Sync Selesai (dengan error)",
          description: data?.stats?.errors?.join(", ") || "Terjadi kesalahan",
          variant: "destructive",
        });
      }
    } catch (err: any) {
      toast({
        title: "Sync Gagal",
        description: err.message || "Gagal menghubungi server",
        variant: "destructive",
      });
    } finally {
      setIsSyncing(false);
    }
  };

  const handleCreate = async (data: BookFormData) => {
    await createBook.mutateAsync(data);
    setIsFormOpen(false);
  };

  const handleUpdate = async (data: BookFormData) => {
    if (editingBook) {
      await updateBook.mutateAsync({ id: editingBook.id, ...data });
      setEditingBook(null);
    }
  };

  const handleDelete = async () => {
    if (deletingBook) {
      await deleteBook.mutateAsync(deletingBook.id);
      setSelectedBookIds((prev) => prev.filter((id) => id !== deletingBook.id));
      setDeletingBook(null);
    }
  };

  const { data: allBooksForExport = [] } = useAllBooks();
  const handleExportCSV = () => {
    const csvData = allBooksForExport.map((b) => ({
      Judul: b.title,
      Penulis: b.author,
      Kategori: b.category,
      ISBN: b.isbn || "",
      Penerbit: b.publisher || "",
      Tahun: b.year_published || "",
      Stok: b.stock,
      KodeItem: b.item_code || "",
      NomorPanggil: b.call_number || "",
      Tampil: b.is_visible !== false ? "Ya" : "Tidak",
    }));
    exportToCSV(csvData, "koleksi-buku");
  };

  const handleToggleVisibility = async (book: BookType) => {
    await updateBook.mutateAsync({ id: book.id, ...book, is_visible: !book.is_visible });
  };

  // Selection & Queue Management
  const isAllPageSelected =
    books.length > 0 && books.every((book) => selectedBookIds.includes(book.id));

  const handleSelectAllCurrentPage = () => {
    if (isAllPageSelected) {
      const pageIds = new Set(books.map((b) => b.id));
      setSelectedBookIds((prev) => prev.filter((id) => !pageIds.has(id)));
    } else {
      const newIds = books.map((b) => b.id);
      setSelectedBookIds((prev) => Array.from(new Set([...prev, ...newIds])));
    }
  };

  const handleToggleSelectBook = (id: string) => {
    setSelectedBookIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleClearQueue = () => {
    setSelectedBookIds([]);
    toast({
      title: "Antrean Dikosongkan",
      description: "Semua buku dalam antrean cetak telah dibersihkan.",
    });
  };

  // Trigger batch print dialog
  const handleOpenBatchPrint = (mode: PrintMode) => {
    if (selectedBookIds.length === 0) {
      toast({
        title: "Antrean Kosong",
        description: "Pilih minimal satu buku untuk dicetak.",
        variant: "destructive",
      });
      return;
    }
    setBatchMode(mode);
    setBatchModalOpen(true);
  };

  const handleOpenSettingsWithTab = (tab: PrintMode) => {
    setSettingsTab(tab);
    setSettingsModalOpen(true);
  };

  // Get selected books object for batch modal
  const selectedBooks = allBooksForExport.filter((b) => selectedBookIds.includes(b.id));

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
          <div>
            <Link to="/admin" className="text-sm text-muted-foreground hover:text-foreground mb-2 inline-block">
              ← Kembali ke Dashboard
            </Link>
            <h1 className="text-3xl font-bold text-foreground">Kelola Koleksi Buku</h1>
            <p className="text-muted-foreground">
              Manajemen buku, barcode item, label panggil, dan kartu katalog ala SLiMS 9 Bulian
            </p>
          </div>
          <div className="flex gap-2 flex-wrap items-center">
            <Button
              variant="outline"
              onClick={() => handleOpenSettingsWithTab("barcode")}
              className="gap-1.5"
            >
              <Settings className="h-4 w-4" />
              Pengaturan Cetak
            </Button>
            <Button variant="outline" onClick={handleExportCSV}>
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
            <Button variant="outline" onClick={handleSyncSLiMS} disabled={isSyncing}>
              <RefreshCw className={`mr-2 h-4 w-4 ${isSyncing ? "animate-spin" : ""}`} />
              {isSyncing ? "Syncing..." : "Sync SLiMS"}
            </Button>
            <Link to="/admin/buku/import">
              <Button variant="outline">
                <Upload className="mr-2 h-4 w-4" />
                Import CSV
              </Button>
            </Link>
            <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Tambah Buku
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Tambah Buku Baru</DialogTitle>
                  <DialogDescription>
                    Isi data buku yang akan ditambahkan ke katalog
                  </DialogDescription>
                </DialogHeader>
                <BookForm onSubmit={handleCreate} isLoading={createBook.isPending} />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* SLiMS PRINT QUEUE BAR */}
        <div className="bg-muted/40 border rounded-xl p-4 mb-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 text-primary rounded-lg">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">Antrean Cetak SLiMS:</span>
                <Badge variant={selectedBookIds.length > 0 ? "default" : "secondary"}>
                  {selectedBookIds.length} buku terpilih
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">
                Pilih buku menggunakan checkbox untuk mencetak barcode, label punggung, atau kartu katalog sekaligus.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <Button
              variant="outline"
              size="sm"
              onClick={handleSelectAllCurrentPage}
              className="gap-1.5"
            >
              {isAllPageSelected ? (
                <>
                  <CheckSquare className="w-4 h-4 text-primary" />
                  Batal Pilih Halaman Ini
                </>
              ) : (
                <>
                  <Square className="w-4 h-4" />
                  Pilih Halaman Ini
                </>
              )}
            </Button>

            {selectedBookIds.length > 0 && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClearQueue}
                className="text-destructive hover:text-destructive"
              >
                Kosongkan
              </Button>
            )}

            <div className="h-6 w-px bg-border hidden md:block" />

            <Button
              size="sm"
              variant={selectedBookIds.length > 0 ? "default" : "secondary"}
              disabled={selectedBookIds.length === 0}
              onClick={() => handleOpenBatchPrint("barcode")}
              className="gap-1.5"
            >
              <Printer className="w-4 h-4" />
              Cetak Barcode
            </Button>

            <Button
              size="sm"
              variant={selectedBookIds.length > 0 ? "default" : "secondary"}
              disabled={selectedBookIds.length === 0}
              onClick={() => handleOpenBatchPrint("label")}
              className="gap-1.5"
            >
              <Tag className="w-4 h-4" />
              Cetak Label
            </Button>

            <Button
              size="sm"
              variant={selectedBookIds.length > 0 ? "outline" : "secondary"}
              disabled={selectedBookIds.length === 0}
              onClick={() => handleOpenBatchPrint("catalog")}
              className="gap-1.5"
            >
              <Layers className="w-4 h-4" />
              Kartu Katalog
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
          <Input
            placeholder="Cari buku berdasarkan judul, penulis, atau kategori..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Book className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{totalBooks}</p>
                  <p className="text-xs text-muted-foreground">Total Buku</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Package className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-2xl font-bold">{totalCount}</p>
                  <p className="text-xs text-muted-foreground">{debouncedSearch ? "Hasil Pencarian" : "Total Buku"}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Search className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-2xl font-bold">{currentPage}/{totalPages || 1}</p>
                  <p className="text-xs text-muted-foreground">Halaman</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Books List */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[...Array(6)].map((_, i) => (
              <Card key={i} className="animate-pulse">
                <div className="h-32 bg-muted" />
                <CardContent className="p-4">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : books.length === 0 ? (
          <Card className="p-12 text-center">
            <Book className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">
              {debouncedSearch ? "Buku tidak ditemukan" : "Belum ada buku"}
            </h3>
            <p className="text-muted-foreground mb-4">
              {debouncedSearch
                ? `Tidak ada buku yang cocok dengan "${debouncedSearch}"`
                : "Mulai tambahkan buku ke katalog perpustakaan"}
            </p>
            {!debouncedSearch && (
              <Button onClick={() => setIsFormOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Tambah Buku Pertama
              </Button>
            )}
          </Card>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {books.map((book, index) => {
                const isSelected = selectedBookIds.includes(book.id);
                return (
                  <motion.div
                    key={book.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Card
                      className={`h-full hover:shadow-md transition-all relative ${
                        isSelected ? "ring-2 ring-primary border-primary/50 bg-primary/[0.02]" : ""
                      } ${book.is_visible === false ? "opacity-60 border-dashed" : ""}`}
                    >
                      {/* Checkbox Overlay for SLiMS Queue Selection */}
                      <div className="absolute top-2 left-2 z-10 bg-background/90 rounded-md p-1.5 shadow-sm border flex items-center gap-1.5">
                        <Checkbox
                          checked={isSelected}
                          onCheckedChange={() => handleToggleSelectBook(book.id)}
                          id={`select-${book.id}`}
                        />
                        <label
                          htmlFor={`select-${book.id}`}
                          className="text-[10px] font-medium cursor-pointer select-none"
                        >
                          Cetak
                        </label>
                      </div>

                      <div className="relative h-32 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                        {book.cover_url ? (
                          <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                        ) : (
                          <Book className="h-12 w-12 text-primary/40" />
                        )}
                        <Badge className="absolute top-2 right-2">{book.category}</Badge>
                        {book.is_visible === false && (
                          <div
                            className="absolute bottom-2 left-2 bg-background/80 rounded-full p-1"
                            title="Disembunyikan dari katalog"
                          >
                            <EyeOff size={12} className="text-muted-foreground" />
                          </div>
                        )}
                      </div>
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-foreground line-clamp-1 mb-1">{book.title}</h3>
                        <p className="text-sm text-muted-foreground mb-2">{book.author}</p>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5">
                            <Badge variant={book.stock > 0 ? "secondary" : "destructive"}>
                              Stok: {book.stock}
                            </Badge>
                            {book.call_number && (
                              <Badge variant="outline" className="font-mono text-[10px]">
                                {book.call_number}
                              </Badge>
                            )}
                          </div>
                          <div className="flex gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              title={book.is_visible === false ? "Tampilkan di katalog" : "Sembunyikan dari katalog"}
                              onClick={() => handleToggleVisibility(book)}
                            >
                              {book.is_visible === false ? (
                                <Eye className="h-4 w-4 text-muted-foreground" />
                              ) : (
                                <EyeOff className="h-4 w-4 text-muted-foreground" />
                              )}
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Cetak Barcode SLiMS"
                              onClick={() => setPrintingBarcodeBook(book)}
                            >
                              <Printer className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Cetak Label Punggung"
                              onClick={() => setPrintingLabelBook(book)}
                            >
                              <Tag className="h-4 w-4 text-muted-foreground" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => setEditingBook(book)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => setDeletingBook(book)}>
                              <Trash2 className="h-4 w-4 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <p className="text-sm text-muted-foreground">
                  Menampilkan {(currentPage - 1) * BOOKS_PER_PAGE + 1}–{Math.min(currentPage * BOOKS_PER_PAGE, totalCount)} dari {totalCount} buku
                </p>
                <div className="flex items-center gap-2">
                  <Button variant="outline" size="icon" disabled={currentPage === 1} onClick={() => setCurrentPage(currentPage - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((page) => page === 1 || page === totalPages || Math.abs(page - currentPage) <= 1)
                    .reduce<(number | string)[]>((acc, page, i, arr) => {
                      if (i > 0 && page - (arr[i - 1] as number) > 1) acc.push("...");
                      acc.push(page);
                      return acc;
                    }, [])
                    .map((page, i) =>
                      typeof page === "string" ? (
                        <span key={`ellipsis-${i}`} className="px-2 text-muted-foreground">…</span>
                      ) : (
                        <Button key={page} variant={currentPage === page ? "default" : "outline"} size="icon" onClick={() => setCurrentPage(page)}>
                          {page}
                        </Button>
                      )
                    )}
                  <Button variant="outline" size="icon" disabled={currentPage === totalPages} onClick={() => setCurrentPage(currentPage + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Edit Dialog */}
      <Dialog open={!!editingBook} onOpenChange={() => setEditingBook(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Buku</DialogTitle>
            <DialogDescription>Perbarui informasi buku</DialogDescription>
          </DialogHeader>
          {editingBook && (
            <BookForm initialData={editingBook} onSubmit={handleUpdate} isLoading={updateBook.isPending} />
          )}
        </DialogContent>
      </Dialog>

      {/* Single Print Barcode Dialog */}
      <Dialog open={!!printingBarcodeBook} onOpenChange={() => setPrintingBarcodeBook(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Cetak Barcode Eksemplar SLiMS</DialogTitle>
            <DialogDescription>
              Cetak barcode tunggal untuk buku &ldquo;{printingBarcodeBook?.title}&rdquo;
            </DialogDescription>
          </DialogHeader>
          {printingBarcodeBook && (
            <PrintBarcode book={printingBarcodeBook} onClose={() => setPrintingBarcodeBook(null)} />
          )}
        </DialogContent>
      </Dialog>

      {/* Single Print Label Dialog */}
      <Dialog open={!!printingLabelBook} onOpenChange={() => setPrintingLabelBook(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Cetak Label Punggung Buku</DialogTitle>
            <DialogDescription>
              Cetak label nomor panggil untuk ditempel di punggung buku
            </DialogDescription>
          </DialogHeader>
          {printingLabelBook && (
            <PrintLabel book={printingLabelBook} onClose={() => setPrintingLabelBook(null)} />
          )}
        </DialogContent>
      </Dialog>

      {/* Batch Print Modal (SLiMS Queue Print) */}
      <BatchPrintModal
        open={batchModalOpen}
        onOpenChange={setBatchModalOpen}
        books={selectedBooks}
        mode={batchMode}
        onOpenSettings={handleOpenSettingsWithTab}
      />

      {/* SLiMS Print Settings Modal */}
      <PrintSettingsModal
        open={settingsModalOpen}
        onOpenChange={setSettingsModalOpen}
        defaultTab={settingsTab}
      />

      {/* Delete Confirm Dialog */}
      <DeleteConfirmDialog
        open={!!deletingBook}
        onClose={() => setDeletingBook(null)}
        onConfirm={handleDelete}
        title="Hapus Buku"
        description={`Apakah Anda yakin ingin menghapus buku "${deletingBook?.title}"? Tindakan ini tidak dapat dibatalkan.`}
        isDeleting={deleteBook.isPending}
      />
    </div>
  );
};

export default AdminBooks;

import { useState } from "react";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, RefreshCw, ArrowLeft, ExternalLink, Youtube, Loader2, HelpCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { useArticles, useSyncArticles, useUpdateArticle, useDeleteArticle, useCreateArticle } from "@/hooks/useArticles";
import ArticleForm from "@/components/admin/ArticleForm";
import DeleteConfirmDialog from "@/components/admin/DeleteConfirmDialog";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import type { Article } from "@/hooks/useArticles";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

const AdminArticles = () => {
  const { data: articles, isLoading } = useArticles();
  const { mutate: syncArticles, isPending: isSyncing } = useSyncArticles();
  const { mutate: createArticle, isPending: isCreating } = useCreateArticle();
  const { mutate: updateArticle, isPending: isUpdating } = useUpdateArticle();
  const { mutate: deleteArticle, isPending: isDeleting } = useDeleteArticle();
  
  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [ytImportOpen, setYtImportOpen] = useState(false);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [ytUrl, setYtUrl] = useState("");
  const [ytImporting, setYtImporting] = useState(false);

  const handleEdit = (article: Article) => {
    setSelectedArticle(article);
    setFormOpen(true);
  };

  const handleDelete = (article: Article) => {
    setSelectedArticle(article);
    setDeleteOpen(true);
  };

  const handleFormSubmit = (data: {
    title: string;
    excerpt?: string;
    content: string;
    category?: string;
    author?: string;
    featured_image?: string;
  }) => {
    if (selectedArticle) {
      updateArticle(
        { id: selectedArticle.id, ...data },
        {
          onSuccess: () => {
            setFormOpen(false);
            setSelectedArticle(null);
          },
        }
      );
    } else {
      createArticle(data, {
        onSuccess: () => {
          setFormOpen(false);
        },
      });
    }
  };

  const handleConfirmDelete = () => {
    if (selectedArticle) {
      deleteArticle(selectedArticle.id, {
        onSuccess: () => {
          setDeleteOpen(false);
          setSelectedArticle(null);
        },
      });
    }
  };

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "-";
    return format(new Date(dateString), "d MMM yyyy", { locale: id });
  };

  const stripHtml = (html: string) => {
    const doc = new DOMParser().parseFromString(html, "text/html");
    return doc.body.textContent || "";
  };

  const extractYouTubeId = (url: string): string | null => {
    const patterns = [
      /(?:youtube\.com\/watch\?(?:.*&)?v=)([\w-]{11})/,
      /youtu\.be\/([\w-]{11})/,
      /youtube\.com\/shorts\/([\w-]{11})/,
      /youtube\.com\/embed\/([\w-]{11})/,
    ];
    for (const p of patterns) {
      const m = url.match(p);
      if (m) return m[1];
    }
    return null;
  };

  const handleYouTubeImport = async () => {
    const videoId = extractYouTubeId(ytUrl);
    if (!videoId) return;
    setYtImporting(true);
    try {
      const { data, error } = await supabase.functions.invoke("youtube-to-article", {
        body: { url: ytUrl },
      });

      if (error || !data || (data as { error?: string }).error) {
        const message =
          (data as { error?: string } | null)?.error ||
          error?.message ||
          "Gagal membuat artikel dari video";
        toast({ title: "Import gagal", description: message, variant: "destructive" });
        return;
      }

      const article = data as {
        title: string;
        excerpt: string;
        content: string;
        author: string;
        featured_image: string;
      };

      createArticle(
        {
          title: article.title,
          excerpt: article.excerpt,
          content: article.content,
          category: "Video",
          author: article.author,
          featured_image: article.featured_image,
        },
        {
          onSuccess: () => {
            setYtImportOpen(false);
            setYtUrl("");
          },
        }
      );
    } finally {
      setYtImporting(false);
    }
  };



  return (
    <div className="min-h-screen bg-muted/30">
      <Header />
      
      <main className="pt-24 pb-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <Link 
              to="/admin" 
              className="inline-flex items-center text-muted-foreground hover:text-foreground mb-4"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Kembali ke Dashboard
            </Link>
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-foreground">Kelola Artikel</h1>
                <p className="text-muted-foreground mt-1">
                  {articles?.length || 0} artikel tersedia
                </p>
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={() => setYtImportOpen(true)}
                  variant="outline"
                  className="text-red-600 border-red-200 hover:bg-red-50 hover:border-red-400"
                >
                  <Youtube className="w-4 h-4 mr-2" />
                  Import YouTube
                </Button>
                <Button
                  onClick={() => setTutorialOpen(true)}
                  variant="outline"
                  className="text-blue-600 border-blue-200 hover:bg-blue-50 hover:border-blue-400"
                >
                  <HelpCircle className="w-4 h-4 mr-2" />
                  Tutorial Otomasi YouTube
                </Button>
                <Button 
                  onClick={() => syncArticles()} 
                  disabled={isSyncing}
                  variant="outline"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                  {isSyncing ? "Syncing..." : "Sync WordPress"}
                </Button>
                <Button onClick={() => {
                  setSelectedArticle(null);
                  setFormOpen(true);
                }}>
                  <Plus className="w-4 h-4 mr-2" />
                  Tambah Artikel
                </Button>
              </div>
            </div>
          </motion.div>

          {/* Table */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Daftar Artikel</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="flex items-center gap-4">
                        <Skeleton className="h-12 w-12 rounded" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-4 w-full" />
                          <Skeleton className="h-3 w-1/2" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : articles && articles.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[80px]">Gambar</TableHead>
                        <TableHead>Judul</TableHead>
                        <TableHead>Kategori</TableHead>
                        <TableHead>Pembicara</TableHead>
                        <TableHead>Tanggal</TableHead>
                        <TableHead className="w-[150px]">Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {articles.map((article) => (
                        <TableRow key={article.id}>
                          <TableCell>
                            {article.featured_image ? (
                              <img
                                src={article.featured_image}
                                alt={stripHtml(article.title)}
                                className="w-12 h-12 object-cover rounded"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-muted rounded flex items-center justify-center text-xs text-muted-foreground">
                                No img
                              </div>
                            )}
                          </TableCell>
                          <TableCell className="font-medium max-w-xs">
                            <span 
                              className="line-clamp-2"
                              dangerouslySetInnerHTML={{ __html: article.title }}
                            />
                          </TableCell>
                          <TableCell>{article.category || "-"}</TableCell>
                          <TableCell>{article.author || "-"}</TableCell>
                          <TableCell>{formatDate(article.published_at)}</TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                asChild
                              >
                                <Link to={`/artikel/${article.slug}`} target="_blank">
                                  <ExternalLink className="h-4 w-4" />
                                </Link>
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEdit(article)}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDelete(article)}
                              >
                                <Trash2 className="h-4 w-4 text-destructive" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    <p>Belum ada artikel.</p>
                    <Button 
                      onClick={() => syncArticles()} 
                      disabled={isSyncing}
                      className="mt-4"
                    >
                      <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                      Sinkronkan dari WordPress
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </main>

      <Footer />

      <ArticleForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setSelectedArticle(null);
        }}
        onSubmit={handleFormSubmit}
        isSubmitting={isCreating || isUpdating}
        article={selectedArticle}
      />

      <DeleteConfirmDialog
        open={deleteOpen}
        onClose={() => {
          setDeleteOpen(false);
          setSelectedArticle(null);
        }}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
        title="Hapus Artikel"
        description={`Apakah Anda yakin ingin menghapus artikel "${selectedArticle ? stripHtml(selectedArticle.title) : ''}"? Tindakan ini tidak dapat dibatalkan.`}
      />

      {/* YouTube Import Dialog */}
      <Dialog open={ytImportOpen} onOpenChange={setYtImportOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Youtube className="h-5 w-5 text-red-500" />
              Import dari YouTube
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="yt_url">URL Video YouTube</Label>
              <Input
                id="yt_url"
                placeholder="https://www.youtube.com/watch?v=..."
                value={ytUrl}
                onChange={(e) => setYtUrl(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Mendukung format: youtube.com/watch?v=, youtu.be/, dan YouTube Shorts</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => { setYtImportOpen(false); setYtUrl(""); }}>Batal</Button>
            <Button
              onClick={handleYouTubeImport}
              disabled={ytImporting || !ytUrl.trim() || !extractYouTubeId(ytUrl)}
              className="bg-red-600 hover:bg-red-700"
            >
              {ytImporting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Mengimpor...</> : "Import sebagai Draf"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tutorial Automation YouTube Modal */}
      <Dialog open={tutorialOpen} onOpenChange={setTutorialOpen}>
        <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-xl">
              <Youtube className="h-6 w-6 text-red-500" />
              Tutorial Otomasi Video YouTube ke Artikel Website
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-6 py-3 text-sm text-foreground">
            <div className="p-4 bg-muted/50 rounded-lg border space-y-2">
              <p className="font-semibold text-base text-primary">Bagaimana Cara Kerja Otomasi Ini?</p>
              <p className="text-muted-foreground leading-relaxed">
                Fitur ini menggunakan <strong>Edge Function Supabase & Gemini AI</strong> untuk mengonversi video YouTube (panjang maupun Shorts) menjadi artikel draf blog yang siap terbit, lengkap dengan judul menarik, ringkasan, isi terstruktur, serta thumbnail otomatis.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold text-base">Langkah-langkah Penggunaan:</h4>
              
              <div className="flex gap-3">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">1</div>
                <div>
                  <p className="font-medium">Salin Link Video YouTube</p>
                  <p className="text-muted-foreground text-xs mt-0.5">Buka YouTube dan salin tautan video/shorts yang ingin dibuatkan artikelnya (contoh: <code className="bg-muted px-1.5 py-0.5 rounded">https://youtu.be/...</code> atau <code className="bg-muted px-1.5 py-0.5 rounded">https://youtube.com/watch?v=...</code>).</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">2</div>
                <div>
                  <p className="font-medium">Klik Tombol "Import YouTube"</p>
                  <p className="text-muted-foreground text-xs mt-0.5">Tempel (paste) link YouTube ke kolom input yang tersedia di modal.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">3</div>
                <div>
                  <p className="font-medium">Sistem Memproses Otomatis</p>
                  <ul className="text-muted-foreground text-xs mt-1 space-y-1 list-disc list-inside">
                    <li>Mengambil thumbnail resolusi tinggi sebagai Featured Image.</li>
                    <li>Membaca transcript atau deskripsi audio video.</li>
                    <li>Menyusun draf artikel berformat HTML dengan heading & poin-poin penting.</li>
                  </ul>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="flex-shrink-0 w-7 h-7 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs">4</div>
                <div>
                  <p className="font-medium">Review & Edit Sebelum Publikasi</p>
                  <p className="text-muted-foreground text-xs mt-0.5">Setelah selesai diimpor, klik icon pensil <Pencil className="inline w-3 h-3 text-primary" /> untuk menyempurnakan tulisan jika diperlukan, lalu simpan.</p>
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-blue-500/10 border border-blue-500/20 rounded-lg flex items-start gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
              <div className="text-xs space-y-1">
                <span className="font-semibold text-blue-600 dark:text-blue-400">Tips Tambahan:</span>
                <p className="text-muted-foreground">Video dengan subtitle (closed caption) bahasa Indonesia atau Inggris menghasilkan artikel yang jauh lebih mendalam dan akurat.</p>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => {
                setTutorialOpen(false);
                setYtImportOpen(true);
              }}
              className="gap-2 bg-primary"
            >
              Coba Sekarang <ArrowRight className="w-4 h-4" />
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AdminArticles;

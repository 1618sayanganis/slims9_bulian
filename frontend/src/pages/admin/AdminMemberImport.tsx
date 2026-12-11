import { useState } from "react";
import { ArrowLeft, Upload, FileText, CheckCircle, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface ImportResult {
  success: boolean;
  stats: {
    total: number;
    parsed: number;
    inserted: number;
    failed: number;
    skipped: number;
  };
  parseErrors: string[];
  insertErrors: string[];
  skippedItems: string[];
}

const AdminMemberImport = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isImporting, setIsImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ImportResult | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setResult(null);
    }
  };

  const handleImport = async () => {
    if (!file) {
      toast.error("Pilih file CSV terlebih dahulu");
      return;
    }

    setIsImporting(true);
    setProgress(10);

    try {
      const csvData = await file.text();
      setProgress(30);

      const { data, error } = await supabase.functions.invoke("import-members", {
        body: { csvData },
      });

      setProgress(100);

      if (error) {
        throw error;
      }

      setResult(data as ImportResult);
      
      if (data.stats.inserted > 0) {
        toast.success(`Berhasil mengimpor ${data.stats.inserted} anggota!`);
      }
    } catch (error: any) {
      console.error("Import error:", error);
      toast.error(`Gagal mengimpor: ${error.message}`);
    } finally {
      setIsImporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <section className="pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-6">
          <div className="mb-8">
            <Link to="/admin/members" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft size={16} />
              Kembali ke Manajemen Anggota
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                <Upload className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Import Anggota</h1>
                <p className="text-muted-foreground">Import data anggota dari file CSV</p>
              </div>
            </div>
          </div>

          <Card className="mb-6">
            <CardHeader>
              <CardTitle>Upload File CSV</CardTitle>
              <CardDescription>
                Format CSV harus sesuai dengan export dari SLiMS/Senayan
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="csv-upload"
                />
                <label htmlFor="csv-upload" className="cursor-pointer">
                  <FileText className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  {file ? (
                    <div>
                      <p className="font-medium text-foreground">{file.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {(file.size / 1024).toFixed(2)} KB
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p className="font-medium text-foreground">Klik untuk memilih file</p>
                      <p className="text-sm text-muted-foreground">atau drag & drop file CSV di sini</p>
                    </div>
                  )}
                </label>
              </div>

              {isImporting && (
                <div className="space-y-2">
                  <Progress value={progress} />
                  <p className="text-sm text-muted-foreground text-center">
                    Mengimpor data... {progress}%
                  </p>
                </div>
              )}

              <Button 
                onClick={handleImport} 
                disabled={!file || isImporting}
                className="w-full"
              >
                {isImporting ? "Mengimpor..." : "Import Data"}
              </Button>
            </CardContent>
          </Card>

          {result && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {result.stats.inserted > 0 ? (
                    <CheckCircle className="w-5 h-5 text-green-500" />
                  ) : (
                    <AlertCircle className="w-5 h-5 text-destructive" />
                  )}
                  Hasil Import
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <p className="text-2xl font-bold text-foreground">{result.stats.total}</p>
                    <p className="text-sm text-muted-foreground">Total Baris</p>
                  </div>
                  <div className="text-center p-4 bg-muted rounded-lg">
                    <p className="text-2xl font-bold text-foreground">{result.stats.parsed}</p>
                    <p className="text-sm text-muted-foreground">Terproses</p>
                  </div>
                  <div className="text-center p-4 bg-green-500/10 rounded-lg">
                    <p className="text-2xl font-bold text-green-500">{result.stats.inserted}</p>
                    <p className="text-sm text-muted-foreground">Berhasil</p>
                  </div>
                  <div className="text-center p-4 bg-destructive/10 rounded-lg">
                    <p className="text-2xl font-bold text-destructive">{result.stats.failed}</p>
                    <p className="text-sm text-muted-foreground">Gagal</p>
                  </div>
                  <div className="text-center p-4 bg-yellow-500/10 rounded-lg">
                    <p className="text-2xl font-bold text-yellow-500">{result.stats.skipped}</p>
                    <p className="text-sm text-muted-foreground">Dilewati</p>
                  </div>
                </div>

                {result.insertErrors.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-medium text-destructive mb-2">Error Insert:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 bg-muted p-3 rounded-lg">
                      {result.insertErrors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {result.parseErrors.length > 0 && (
                  <div className="mb-4">
                    <h4 className="font-medium text-yellow-500 mb-2">Error Parse:</h4>
                    <ul className="text-sm text-muted-foreground space-y-1 bg-muted p-3 rounded-lg">
                      {result.parseErrors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default AdminMemberImport;

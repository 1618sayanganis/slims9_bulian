import { useState, useEffect } from "react";
import { ArrowLeft, Settings, Save } from "lucide-react";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { toast } from "@/hooks/use-toast";

const AdminSettings = () => {
  const { settings, isLoading, updateSetting } = useSiteSettings();
  const [waNumber, setWaNumber] = useState("");

  useEffect(() => {
    if (settings?.whatsapp_number) {
      setWaNumber(settings.whatsapp_number);
    }
  }, [settings]);

  const handleSave = async () => {
    try {
      await updateSetting.mutateAsync({ key: "whatsapp_number", value: waNumber });
      toast({ title: "Berhasil", description: "Nomor WhatsApp berhasil diperbarui" });
    } catch {
      toast({ title: "Gagal", description: "Gagal menyimpan pengaturan", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <section className="pt-24 pb-16">
        <div className="max-w-3xl mx-auto px-6">
          <div className="mb-8">
            <Link to="/admin" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-4">
              <ArrowLeft size={16} />
              Kembali ke Dashboard
            </Link>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary/20 rounded-lg flex items-center justify-center">
                <Settings className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Pengaturan Situs</h1>
                <p className="text-muted-foreground">Kelola pengaturan umum website</p>
              </div>
            </div>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Nomor WhatsApp</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="wa-number">Nomor WhatsApp (format: 6282230920864)</Label>
                <Input
                  id="wa-number"
                  placeholder="6282230920864"
                  value={waNumber}
                  onChange={(e) => setWaNumber(e.target.value)}
                  disabled={isLoading}
                />
                <p className="text-sm text-muted-foreground">
                  Nomor ini akan digunakan pada tombol WhatsApp di seluruh halaman website.
                </p>
              </div>
              <Button onClick={handleSave} disabled={updateSetting.isPending} className="gap-2">
                <Save size={16} />
                {updateSetting.isPending ? "Menyimpan..." : "Simpan"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default AdminSettings;

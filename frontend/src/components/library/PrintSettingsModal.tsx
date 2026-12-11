import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { SLiMSPrintSettings, useSLiMSPrintSettings } from "@/hooks/useSLiMSPrintSettings";
import { Settings, RotateCcw, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface PrintSettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: "barcode" | "label" | "catalog";
}

export const PrintSettingsModal = ({
  open,
  onOpenChange,
  defaultTab = "barcode",
}: PrintSettingsModalProps) => {
  const { toast } = useToast();
  const { settings, updateSettings, resetSettings } = useSLiMSPrintSettings();
  const [form, setForm] = useState<SLiMSPrintSettings>(settings);

  // Sync state with settings when modal opens
  const handleOpenChange = (newOpen: boolean) => {
    if (newOpen) {
      setForm(settings);
    }
    onOpenChange(newOpen);
  };

  const handleSave = () => {
    updateSettings(form);
    toast({
      title: "Pengaturan Tersimpan",
      description: "Format cetak SLiMS berhasil diperbarui.",
    });
    onOpenChange(false);
  };

  const handleReset = () => {
    resetSettings();
    setForm(settings);
    toast({
      title: "Pengaturan Direset",
      description: "Format cetak telah dikembalikan ke standar SLiMS 9 Bulian.",
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-primary" />
            <DialogTitle>Pengaturan Cetak SLiMS (Print Settings)</DialogTitle>
          </div>
          <DialogDescription>
            Sesuaikan ukuran kertas, margin, dan parameter pencetakan sesuai standar SLiMS 9 Bulian.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Global Library Name */}
          <div className="space-y-1.5 p-3 rounded-lg border bg-muted/30">
            <Label htmlFor="libraryName" className="font-semibold text-sm">
              Nama Perpustakaan (Header)
            </Label>
            <Input
              id="libraryName"
              value={form.libraryName}
              onChange={(e) => setForm({ ...form, libraryName: e.target.value })}
              placeholder="Contoh: Perpustakaan Kaliurang"
            />
            <p className="text-xs text-muted-foreground">
              Muncul di bagian atas setiap label dan barcode eksemplar.
            </p>
          </div>

          <Tabs defaultValue={defaultTab} className="w-full">
            <TabsList className="grid grid-cols-3 w-full">
              <TabsTrigger value="barcode">Item Barcode</TabsTrigger>
              <TabsTrigger value="label">Label Punggung</TabsTrigger>
              <TabsTrigger value="catalog">Kartu Katalog</TabsTrigger>
            </TabsList>

            {/* TAB BARCODE */}
            <TabsContent value="barcode" className="space-y-4 pt-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Lebar Kotak (cm)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={form.barcodeWidthCm}
                    onChange={(e) =>
                      setForm({ ...form, barcodeWidthCm: parseFloat(e.target.value) || 0 })
                    }
                  />
                  <p className="text-xs text-muted-foreground">Standar SLiMS: 7 cm</p>
                </div>
                <div className="space-y-1.5">
                  <Label>Tinggi Kotak (cm)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={form.barcodeHeightCm}
                    onChange={(e) =>
                      setForm({ ...form, barcodeHeightCm: parseFloat(e.target.value) || 0 })
                    }
                  />
                  <p className="text-xs text-muted-foreground">Standar SLiMS: 4.5 – 5 cm</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Jumlah Kolom Per Baris</Label>
                  <Input
                    type="number"
                    min="1"
                    max="5"
                    value={form.barcodeItemsPerRow}
                    onChange={(e) =>
                      setForm({ ...form, barcodeItemsPerRow: parseInt(e.target.value) || 1 })
                    }
                  />
                  <p className="text-xs text-muted-foreground">Standar SLiMS: 3 item per baris</p>
                </div>
                <div className="space-y-1.5">
                  <Label>Skala Barcode (%)</Label>
                  <Input
                    type="number"
                    min="40"
                    max="100"
                    value={form.barcodeScale}
                    onChange={(e) =>
                      setForm({ ...form, barcodeScale: parseInt(e.target.value) || 80 })
                    }
                  />
                  <p className="text-xs text-muted-foreground">Standar SLiMS: 70% – 80%</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Potong Judul (Jumlah Karakter)</Label>
                  <Input
                    type="number"
                    value={form.barcodeCutTitle}
                    onChange={(e) =>
                      setForm({ ...form, barcodeCutTitle: parseInt(e.target.value) || 0 })
                    }
                  />
                  <p className="text-xs text-muted-foreground">0 untuk menampilkan tanpa pemotongan</p>
                </div>
                <div className="space-y-1.5">
                  <Label>Ukuran Font Judul (pt)</Label>
                  <Input
                    type="number"
                    value={form.barcodeFontSizePt}
                    onChange={(e) =>
                      setForm({ ...form, barcodeFontSizePt: parseInt(e.target.value) || 9 })
                    }
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="space-y-0.5">
                  <Label>Tampilkan Header Nama Perpustakaan</Label>
                  <p className="text-xs text-muted-foreground">
                    Menampilkan strip abu-abu nama perpustakaan di atas barcode.
                  </p>
                </div>
                <Switch
                  checked={form.barcodeIncludeHeader}
                  onCheckedChange={(c) => setForm({ ...form, barcodeIncludeHeader: c })}
                />
              </div>
            </TabsContent>

            {/* TAB LABEL PUNGGUNG */}
            <TabsContent value="label" className="space-y-4 pt-3">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Lebar Label (cm)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={form.labelWidthCm}
                    onChange={(e) =>
                      setForm({ ...form, labelWidthCm: parseFloat(e.target.value) || 0 })
                    }
                  />
                  <p className="text-xs text-muted-foreground">Standar SLiMS: 6.5 – 8 cm</p>
                </div>
                <div className="space-y-1.5">
                  <Label>Tinggi Label (cm)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={form.labelHeightCm}
                    onChange={(e) =>
                      setForm({ ...form, labelHeightCm: parseFloat(e.target.value) || 0 })
                    }
                  />
                  <p className="text-xs text-muted-foreground">Standar SLiMS: 3.3 – 3.5 cm</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Kolom Per Baris</Label>
                  <Input
                    type="number"
                    min="1"
                    max="5"
                    value={form.labelItemsPerRow}
                    onChange={(e) =>
                      setForm({ ...form, labelItemsPerRow: parseInt(e.target.value) || 1 })
                    }
                  />
                  <p className="text-xs text-muted-foreground">Standar SLiMS: 3 label per baris</p>
                </div>
                <div className="space-y-1.5">
                  <Label>Ukuran Font Call Number (pt)</Label>
                  <Input
                    type="number"
                    value={form.labelFontSizePt}
                    onChange={(e) =>
                      setForm({ ...form, labelFontSizePt: parseInt(e.target.value) || 10 })
                    }
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="space-y-0.5">
                  <Label>Tampilkan Header Nama Perpustakaan</Label>
                  <p className="text-xs text-muted-foreground">
                    Garis judul instansi di sisi atas label buku.
                  </p>
                </div>
                <Switch
                  checked={form.labelIncludeHeader}
                  onCheckedChange={(c) => setForm({ ...form, labelIncludeHeader: c })}
                />
              </div>
            </TabsContent>

            {/* TAB KARTU KATALOG */}
            <TabsContent value="catalog" className="space-y-4 pt-3">
              <div className="p-3 bg-muted/40 rounded-lg text-xs space-y-1 text-muted-foreground">
                <p className="font-semibold text-foreground">Standar Kartu Katalog SLiMS:</p>
                <p>• Dimensi standar kartu: 12.5 cm × 7.5 cm (format kartu lemari katalog).</p>
                <p>• Memuat Nomor Panggil, Pengarang Utama, Judul, Edisi, Penerbit, Kolasi/Fisik, ISBN, dan Subjek.</p>
              </div>

              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div className="space-y-0.5">
                  <Label>Tampilkan Garis Pembatas Kotak (Border)</Label>
                  <p className="text-xs text-muted-foreground">
                    Memberikan garis tepi solid untuk memotong kartu fisik katalog.
                  </p>
                </div>
                <Switch
                  checked={form.catalogIncludeBorder}
                  onCheckedChange={(c) => setForm({ ...form, catalogIncludeBorder: c })}
                />
              </div>
            </TabsContent>
          </Tabs>
        </div>

        <DialogFooter className="flex justify-between items-center w-full sm:justify-between gap-2 border-t pt-4">
          <Button variant="ghost" size="sm" onClick={handleReset} className="text-muted-foreground gap-1.5">
            <RotateCcw className="w-4 h-4" />
            Reset ke Default SLiMS
          </Button>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button onClick={handleSave} className="gap-1.5">
              <Check className="w-4 h-4" />
              Simpan Pengaturan
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default PrintSettingsModal;

import { useEffect, useRef } from "react";
import { Book as BookType } from "@/hooks/useBooks";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Printer, Settings, X } from "lucide-react";
import { useSLiMSPrintSettings } from "@/hooks/useSLiMSPrintSettings";
import JsBarcode from "jsbarcode";

export type PrintMode = "barcode" | "label" | "catalog";

interface BatchPrintModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  books: BookType[];
  mode: PrintMode;
  onOpenSettings: (tab: PrintMode) => void;
}

export const BatchPrintModal = ({
  open,
  onOpenChange,
  books,
  mode,
  onOpenSettings,
}: BatchPrintModalProps) => {
  const { settings } = useSLiMSPrintSettings();
  const printAreaRef = useRef<HTMLDivElement>(null);

  // Render barcodes after modal opens / books update
  useEffect(() => {
    if (open && mode === "barcode") {
      setTimeout(() => {
        books.forEach((book, idx) => {
          const svgElement = document.getElementById(`batch-barcode-${idx}`);
          if (svgElement) {
            const codeValue = book.item_code || book.isbn || book.id.substring(0, 8);
            try {
              JsBarcode(svgElement, codeValue, {
                format: "CODE128",
                lineColor: "#000000",
                width: 1.6,
                height: 42,
                displayValue: true,
                fontSize: 12,
                font: "monospace",
                margin: 0,
              });
            } catch (err) {
              console.error("Barcode generation error for", codeValue, err);
            }
          }
        });
      }, 100);
    }
  }, [open, books, mode, settings]);

  const handlePrint = () => {
    const printContent = printAreaRef.current;
    if (!printContent) return;

    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      // Fallback to inline print
      window.print();
      return;
    }

    const titleText =
      mode === "barcode"
        ? "Cetak Barcode SLiMS"
        : mode === "label"
        ? "Cetak Label Punggung SLiMS"
        : "Cetak Kartu Katalog SLiMS";

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>${titleText}</title>
          <style>
            @page {
              size: auto;
              margin: 10mm;
            }
            body {
              font-family: Arial, Helvetica, sans-serif;
              background: #fff;
              color: #000;
              margin: 0;
              padding: 0;
            }
            .print-grid {
              display: grid;
              grid-template-columns: repeat(${
                mode === "barcode"
                  ? settings.barcodeItemsPerRow
                  : mode === "label"
                  ? settings.labelItemsPerRow
                  : 1
              }, max-content);
              gap: 4mm;
              align-items: start;
            }
            /* SLiMS Barcode Item Styling */
            .slims-barcode-box {
              width: ${settings.barcodeWidthCm}cm;
              min-height: ${settings.barcodeHeightCm}cm;
              box-sizing: border-box;
              border: ${settings.barcodeBorderPx}px solid #000;
              text-align: center;
              padding: 2mm;
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              page-break-inside: avoid;
              background: #fff;
            }
            .slims-header {
              background-color: #eee;
              font-weight: bold;
              font-size: 8pt;
              padding: 1.5mm 1mm;
              margin-bottom: 1.5mm;
              text-transform: uppercase;
              border-bottom: 1px solid #ddd;
            }
            .slims-title {
              font-size: ${settings.barcodeFontSizePt}pt;
              line-height: 1.15;
              max-height: 2.3em;
              overflow: hidden;
              margin-bottom: 1mm;
              font-weight: 500;
            }
            .slims-barcode-svg {
              width: ${settings.barcodeScale}%;
              margin: 0 auto;
              height: auto;
            }

            /* SLiMS Label Punggung Styling */
            .slims-label-box {
              width: ${settings.labelWidthCm}cm;
              height: ${settings.labelHeightCm}cm;
              box-sizing: border-box;
              border: ${settings.labelBorderPx}px solid #000;
              text-align: center;
              padding: 1.5mm;
              display: flex;
              flex-direction: column;
              justify-content: flex-start;
              align-items: center;
              page-break-inside: avoid;
              background: #fff;
            }
            .slims-callno-row {
              font-size: ${settings.labelFontSizePt}pt;
              font-family: 'Courier New', Courier, monospace;
              font-weight: bold;
              line-height: 1.25;
            }

            /* SLiMS Catalog Card Styling */
            .slims-catalog-card {
              width: 12.5cm;
              height: 7.5cm;
              box-sizing: border-box;
              ${settings.catalogIncludeBorder ? "border: 1px solid #333;" : "border: 1px dashed #ccc;"}
              padding: 5mm;
              font-family: 'Times New Roman', Times, serif;
              font-size: 10pt;
              line-height: 1.25;
              page-break-after: always;
              display: flex;
              flex-direction: column;
              justify-content: flex-start;
              background: #fff;
              margin-bottom: 5mm;
            }
            .slims-catalog-card:last-child {
              page-break-after: auto;
            }
            .catalog-callno {
              float: left;
              width: 2.6cm;
              font-weight: bold;
              font-family: monospace;
              font-size: 9.5pt;
              line-height: 1.2;
            }
            .catalog-body {
              margin-left: 2.8cm;
            }
            .catalog-author {
              font-weight: bold;
              margin-bottom: 2mm;
            }
            .catalog-title-block {
              text-indent: 5mm;
              margin-bottom: 2mm;
            }
            .catalog-subject {
              margin-top: 3mm;
              font-size: 8.5pt;
              border-top: 1px dotted #ccc;
              padding-top: 1.5mm;
            }
          </style>
        </head>
        <body>
          <div class="print-grid">
            ${printContent.innerHTML}
          </div>
          <script>
            window.onload = function() {
              window.focus();
              window.print();
              setTimeout(function() {
                window.close();
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Helper parser for call number ala SLiMS
  const parseCallNumber = (book: BookType) => {
    const rawCall = (book.call_number || "").trim();
    if (rawCall) {
      const parts = rawCall.split(/\s+/);
      const classNum = parts[0] || "800";
      const authorLetters = parts[1] || (book.author ? book.author.substring(0, 3).toUpperCase() : "XXX");
      const titleInitial = parts[2] || (book.title ? book.title.substring(0, 1).toLowerCase() : "x");
      return { classNum, authorLetters, titleInitial };
    }
    const classNum = book.classification || "800";
    const authorLetters = book.author ? book.author.substring(0, 3).toUpperCase() : "XXX";
    const titleInitial = book.title ? book.title.substring(0, 1).toLowerCase() : "x";
    return { classNum, authorLetters, titleInitial };
  };

  const getTruncatedTitle = (title: string, cutLimit: number) => {
    if (cutLimit > 0 && title.length > cutLimit) {
      return title.substring(0, cutLimit) + "...";
    }
    return title;
  };

  const modeTitle =
    mode === "barcode"
      ? "Cetak Barcode Eksemplar"
      : mode === "label"
      ? "Cetak Label Punggung Buku"
      : "Cetak Kartu Katalog Standar";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col p-6">
        <DialogHeader className="flex flex-row items-center justify-between pb-2 border-b">
          <div>
            <DialogTitle className="text-xl flex items-center gap-2">
              <Printer className="w-5 h-5 text-primary" />
              {modeTitle}
            </DialogTitle>
            <DialogDescription>
              {books.length} buku terpilih dalam antrean cetak SLiMS 9 Bulian.
            </DialogDescription>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onOpenSettings(mode)}
            className="gap-1.5"
          >
            <Settings className="w-4 h-4" />
            Pengaturan Cetak
          </Button>
        </DialogHeader>

        {/* PREVIEW CONTAINER */}
        <div className="flex-1 overflow-y-auto my-4 p-4 bg-muted/20 border rounded-lg max-h-[60vh]">
          <div
            ref={printAreaRef}
            className="grid gap-3 justify-center"
            style={{
              gridTemplateColumns: `repeat(${
                mode === "barcode"
                  ? settings.barcodeItemsPerRow
                  : mode === "label"
                  ? settings.labelItemsPerRow
                  : 1
              }, max-content)`,
            }}
          >
            {/* MODE: BARCODE ITEM */}
            {mode === "barcode" &&
              books.map((book, idx) => (
                <div
                  key={book.id + idx}
                  className="bg-white text-black flex flex-col justify-between"
                  style={{
                    width: `${settings.barcodeWidthCm}cm`,
                    minHeight: `${settings.barcodeHeightCm}cm`,
                    border: `${settings.barcodeBorderPx}px solid #000`,
                    padding: "6px",
                  }}
                >
                  {settings.barcodeIncludeHeader && (
                    <div className="bg-gray-200 text-black font-bold text-[10px] uppercase text-center py-1 mb-1 border-b border-gray-300 tracking-wider">
                      {settings.libraryName || "Perpustakaan"}
                    </div>
                  )}
                  <div
                    className="font-medium text-center line-clamp-2 px-1 text-gray-800"
                    style={{ fontSize: `${settings.barcodeFontSizePt}pt` }}
                  >
                    {getTruncatedTitle(book.title, settings.barcodeCutTitle)}
                  </div>
                  <div className="flex justify-center items-center py-1">
                    <svg id={`batch-barcode-${idx}`} className="max-w-full" />
                  </div>
                </div>
              ))}

            {/* MODE: LABEL PUNGGUNG */}
            {mode === "label" &&
              books.map((book, idx) => {
                const { classNum, authorLetters, titleInitial } = parseCallNumber(book);
                return (
                  <div
                    key={book.id + idx}
                    className="bg-white text-black flex flex-col justify-start items-center"
                    style={{
                      width: `${settings.labelWidthCm}cm`,
                      height: `${settings.labelHeightCm}cm`,
                      border: `${settings.labelBorderPx}px solid #000`,
                      padding: "4px",
                    }}
                  >
                    {settings.labelIncludeHeader && (
                      <div className="bg-gray-200 text-black font-bold text-[9px] uppercase text-center w-full py-0.5 mb-1 border-b border-gray-300">
                        {settings.libraryName || "Perpustakaan"}
                      </div>
                    )}
                    <div
                      className="font-mono font-bold text-center leading-tight mt-1"
                      style={{ fontSize: `${settings.labelFontSizePt}pt` }}
                    >
                      <div>{classNum}</div>
                      <div>{authorLetters}</div>
                      <div>{titleInitial}</div>
                    </div>
                  </div>
                );
              })}

            {/* MODE: KARTU KATALOG */}
            {mode === "catalog" &&
              books.map((book, idx) => {
                const { classNum, authorLetters, titleInitial } = parseCallNumber(book);
                return (
                  <div
                    key={book.id + idx}
                    className={`bg-white text-black p-6 font-serif ${
                      settings.catalogIncludeBorder ? "border border-gray-700" : "border border-dashed border-gray-400"
                    }`}
                    style={{
                      width: "12.5cm",
                      minHeight: "7.5cm",
                      fontSize: "10pt",
                      lineHeight: "1.3",
                    }}
                  >
                    {/* Call Number Column */}
                    <div className="float-left w-[2.4cm] font-mono font-bold text-xs space-y-0.5">
                      <div>{classNum}</div>
                      <div>{authorLetters}</div>
                      <div>{titleInitial}</div>
                      {book.year_published && <div className="text-[10px] text-gray-600">{book.year_published}</div>}
                    </div>

                    {/* Catalog Content */}
                    <div className="ml-[2.6cm] space-y-1">
                      <div className="font-bold">{book.author}</div>
                      <p className="indent-4">
                        {book.title}
                        {book.edition ? ` -- Cet. ${book.edition}.` : "."}
                        {book.publisher ? ` -- ${book.publisher}` : ""}
                        {book.year_published ? `, ${book.year_published}.` : "."}
                      </p>
                      {book.isbn && <p className="text-xs">ISBN {book.isbn}</p>}
                      <div className="pt-2 mt-2 border-t border-dotted border-gray-300 text-xs text-gray-700 flex justify-between">
                        <span>1. {book.category}</span>
                        <span>Stok: {book.stock} Eks.</span>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* MODAL FOOTER */}
        <div className="flex justify-between items-center border-t pt-4">
          <div className="text-xs text-muted-foreground">
            💡 Gunakan opsi cetak browser (Save as PDF / Printer) untuk mencetak langsung ke kertas label/stiker.
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Tutup
            </Button>
            <Button onClick={handlePrint} className="gap-2">
              <Printer className="w-4 h-4" />
              Cetak Sekarang
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default BatchPrintModal;

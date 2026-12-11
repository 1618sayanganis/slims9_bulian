import { useEffect, useRef } from "react";
import { Book as BookType } from "@/hooks/useBooks";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { useSLiMSPrintSettings } from "@/hooks/useSLiMSPrintSettings";
import JsBarcode from "jsbarcode";

interface PrintBarcodeProps {
  book: BookType;
  onClose?: () => void;
}

const PrintBarcode = ({ book, onClose }: PrintBarcodeProps) => {
  const { settings } = useSLiMSPrintSettings();
  const barcodeSvgRef = useRef<SVGSVGElement>(null);

  const barcodeValue = book.item_code || book.isbn || book.id.substring(0, 8);

  useEffect(() => {
    if (barcodeSvgRef.current) {
      try {
        JsBarcode(barcodeSvgRef.current, barcodeValue, {
          format: "CODE128",
          lineColor: "#000000",
          width: 1.8,
          height: 45,
          displayValue: true,
          fontSize: 12,
          font: "monospace",
          margin: 0,
        });
      } catch (e) {
        console.error("Barcode generation error:", e);
      }
    }
  }, [barcodeValue]);

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      return;
    }

    const titleDisplay =
      settings.barcodeCutTitle > 0 && book.title.length > settings.barcodeCutTitle
        ? book.title.substring(0, settings.barcodeCutTitle) + "..."
        : book.title;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Cetak Barcode - ${book.title}</title>
          <style>
            @page {
              size: auto;
              margin: 10mm;
            }
            body {
              font-family: Arial, sans-serif;
              background: #fff;
              margin: 0;
              padding: 10px;
            }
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
              max-height: 2.4em;
              overflow: hidden;
              margin-bottom: 1mm;
              font-weight: 500;
            }
            .barcode-wrap svg {
              width: ${settings.barcodeScale}%;
              height: auto;
            }
          </style>
        </head>
        <body>
          <div class="slims-barcode-box">
            ${
              settings.barcodeIncludeHeader
                ? `<div class="slims-header">${settings.libraryName || "Perpustakaan"}</div>`
                : ""
            }
            <div class="slims-title">${titleDisplay}</div>
            <div class="barcode-wrap">
              ${barcodeSvgRef.current ? barcodeSvgRef.current.outerHTML : ""}
            </div>
          </div>
          <script>
            window.onload = function() {
              window.focus();
              window.print();
              setTimeout(function() { window.close(); }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const titleDisplay =
    settings.barcodeCutTitle > 0 && book.title.length > settings.barcodeCutTitle
      ? book.title.substring(0, settings.barcodeCutTitle) + "..."
      : book.title;

  return (
    <div className="flex flex-col items-center justify-center p-4 space-y-6">
      {/* Box SLiMS Barcode Item Preview */}
      <div
        className="bg-white text-black flex flex-col justify-between shadow-sm"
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
          {titleDisplay}
        </div>
        <div className="flex justify-center items-center py-1">
          <svg ref={barcodeSvgRef} className="max-w-full" />
        </div>
      </div>

      <div className="flex justify-between w-full pt-2 border-t">
        <div className="text-xs text-muted-foreground flex items-center">
          Format: Code128 ({barcodeValue})
        </div>
        <div className="flex space-x-2">
          {onClose && (
            <Button variant="outline" onClick={onClose}>
              Batal
            </Button>
          )}
          <Button onClick={handlePrint} className="gap-2">
            <Printer size={16} />
            Cetak Barcode
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PrintBarcode;

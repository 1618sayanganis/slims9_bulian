import { Book as BookType } from "@/hooks/useBooks";
import { Button } from "@/components/ui/button";
import { Printer } from "lucide-react";
import { useSLiMSPrintSettings } from "@/hooks/useSLiMSPrintSettings";

interface PrintLabelProps {
  book: BookType;
  onClose?: () => void;
}

const PrintLabel = ({ book, onClose }: PrintLabelProps) => {
  const { settings } = useSLiMSPrintSettings();

  const parseCallNumber = (b: BookType) => {
    const rawCall = (b.call_number || "").trim();
    if (rawCall) {
      const parts = rawCall.split(/\s+/);
      const classNum = parts[0] || "800";
      const authorLetters = parts[1] || (b.author ? b.author.substring(0, 3).toUpperCase() : "XXX");
      const titleInitial = parts[2] || (b.title ? b.title.substring(0, 1).toLowerCase() : "x");
      return { classNum, authorLetters, titleInitial };
    }
    const classNum = b.classification || "800";
    const authorLetters = b.author ? b.author.substring(0, 3).toUpperCase() : "XXX";
    const titleInitial = b.title ? b.title.substring(0, 1).toLowerCase() : "x";
    return { classNum, authorLetters, titleInitial };
  };

  const { classNum, authorLetters, titleInitial } = parseCallNumber(book);

  const handlePrint = () => {
    const printWindow = window.open("", "_blank");
    if (!printWindow) {
      window.print();
      return;
    }

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Cetak Label Punggung - ${book.title}</title>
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
              background: #fff;
            }
            .slims-header {
              background-color: #eee;
              font-weight: bold;
              font-size: 8pt;
              padding: 1mm;
              width: 100%;
              text-transform: uppercase;
              border-bottom: 1px solid #ddd;
              margin-bottom: 2mm;
            }
            .slims-callno-row {
              font-size: ${settings.labelFontSizePt}pt;
              font-family: 'Courier New', Courier, monospace;
              font-weight: bold;
              line-height: 1.25;
            }
          </style>
        </head>
        <body>
          <div class="slims-label-box">
            ${
              settings.labelIncludeHeader
                ? `<div class="slims-header">${settings.libraryName || "Perpustakaan"}</div>`
                : ""
            }
            <div class="slims-callno-row">
              <div>${classNum}</div>
              <div>${authorLetters}</div>
              <div>${titleInitial}</div>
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

  return (
    <div className="flex flex-col items-center justify-center p-4 space-y-6">
      {/* Box SLiMS Label Preview */}
      <div
        className="bg-white text-black flex flex-col justify-start items-center shadow-sm"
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

      <div className="flex justify-between w-full pt-2 border-t">
        <div className="text-xs text-muted-foreground flex items-center">
          Label Punggung: {classNum} {authorLetters} {titleInitial}
        </div>
        <div className="flex space-x-2">
          {onClose && (
            <Button variant="outline" onClick={onClose}>
              Batal
            </Button>
          )}
          <Button onClick={handlePrint} className="gap-2">
            <Printer size={16} />
            Cetak Label
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PrintLabel;

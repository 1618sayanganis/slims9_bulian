import { useState } from "react";

export interface SLiMSPrintSettings {
  libraryName: string;
  // Barcode settings
  barcodeWidthCm: number;
  barcodeHeightCm: number;
  barcodeItemsPerRow: number;
  barcodeMarginCm: number;
  barcodeScale: number; // in percent
  barcodeCutTitle: number;
  barcodeIncludeHeader: boolean;
  barcodeFontSizePt: number;
  barcodeBorderPx: number;

  // Label settings
  labelWidthCm: number;
  labelHeightCm: number;
  labelItemsPerRow: number;
  labelMarginCm: number;
  labelIncludeHeader: boolean;
  labelFontSizePt: number;
  labelBorderPx: number;

  // Catalog card settings
  catalogItemsPerPage: number;
  catalogIncludeBorder: boolean;
}

export const DEFAULT_SLIMS_PRINT_SETTINGS: SLiMSPrintSettings = {
  libraryName: "Perpustakaan Kaliurang",
  barcodeWidthCm: 7,
  barcodeHeightCm: 4.5,
  barcodeItemsPerRow: 3,
  barcodeMarginCm: 0.1,
  barcodeScale: 80,
  barcodeCutTitle: 40,
  barcodeIncludeHeader: true,
  barcodeFontSizePt: 9,
  barcodeBorderPx: 1,

  labelWidthCm: 6.5,
  labelHeightCm: 3.5,
  labelItemsPerRow: 3,
  labelMarginCm: 0.1,
  labelIncludeHeader: true,
  labelFontSizePt: 10,
  labelBorderPx: 1,

  catalogItemsPerPage: 3,
  catalogIncludeBorder: true,
};

const STORAGE_KEY = "slims_print_settings";

export function useSLiMSPrintSettings() {
  const [settings, setSettings] = useState<SLiMSPrintSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SLIMS_PRINT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch {
      // fallback
    }
    return DEFAULT_SLIMS_PRINT_SETTINGS;
  });

  const updateSettings = (newSettings: Partial<SLiMSPrintSettings>) => {
    setSettings((prev) => {
      const updated = { ...prev, ...newSettings };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch (e) {
        console.error("Failed to save SLiMS print settings", e);
      }
      return updated;
    });
  };

  const resetSettings = () => {
    setSettings(DEFAULT_SLIMS_PRINT_SETTINGS);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (e) {
      console.error(e);
    }
  };

  return { settings, updateSettings, resetSettings };
}

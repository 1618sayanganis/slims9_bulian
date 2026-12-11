import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, X, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createPortal } from "react-dom";

interface TutorialStep {
  targetId: string;
  title: string;
  description: string;
  icon: string;
}

const tutorialSteps: TutorialStep[] = [
  {
    targetId: "stat-fasilitas",
    title: "Statistik Fasilitas",
    description: "Lihat jumlah fasilitas yang terdaftar. Klik untuk masuk ke halaman kelola fasilitas.",
    icon: "🏢",
  },
  {
    targetId: "stat-program",
    title: "Statistik Program",
    description: "Lihat jumlah program kegiatan aktif. Klik untuk mengelola program.",
    icon: "📚",
  },
  {
    targetId: "stat-buku",
    title: "Koleksi Buku",
    description: "Total koleksi buku di perpustakaan. Klik untuk mengelola katalog buku.",
    icon: "📖",
  },
  {
    targetId: "stat-anggota",
    title: "Total Anggota",
    description: "Jumlah anggota perpustakaan terdaftar. Klik untuk mengelola data anggota.",
    icon: "👥",
  },
  {
    targetId: "action-fasilitas",
    title: "Kelola Fasilitas",
    description: "Tambah, edit, atau hapus fasilitas seperti ruang baca, pendopo, studio, dan lainnya.",
    icon: "🏗️",
  },
  {
    targetId: "action-program",
    title: "Kelola Program",
    description: "Atur program kegiatan rutin seperti kelas bahasa Inggris, diskusi buku, dan kegiatan anak.",
    icon: "📋",
  },
  {
    targetId: "action-buku",
    title: "Kelola Buku",
    description: "Kelola seluruh koleksi perpustakaan. Import data buku dari CSV/SLiMS.",
    icon: "📕",
  },
  {
    targetId: "action-sirkulasi",
    title: "Sirkulasi",
    description: "Kelola peminjaman dan pengembalian buku. Catat siapa meminjam buku apa.",
    icon: "🔄",
  },
  {
    targetId: "action-anggota",
    title: "Kelola Anggota & Volunteer",
    description: "Kelola anggota perpustakaan dan pendaftaran volunteer. Import anggota dari CSV.",
    icon: "🪪",
  },
  {
    targetId: "action-booking",
    title: "Kelola Booking",
    description: "Setujui atau tolak permintaan booking fasilitas dari pengunjung.",
    icon: "📅",
  },
  {
    targetId: "action-roles",
    title: "Manajemen Akses",
    description: "Atur role pengguna: Super Admin, Admin, atau Operator.",
    icon: "🛡️",
  },
  {
    targetId: "action-rewards",
    title: "Kelola Reward",
    description: "Atur sistem poin, badge, dan leaderboard anggota.",
    icon: "🏆",
  },
  {
    targetId: "action-artikel",
    title: "Kelola Artikel",
    description: "Tulis dan kelola artikel/blog untuk halaman publik.",
    icon: "📝",
  },
  {
    targetId: "action-event",
    title: "Kelola Event",
    description: "Buat dan kelola acara. Atur tanggal, lokasi, dan pendaftaran peserta.",
    icon: "🎉",
  },
  {
    targetId: "action-donasi",
    title: "Donasi Buku",
    description: "Kelola pengajuan donasi buku dari masyarakat.",
    icon: "🎁",
  },
  {
    targetId: "action-pengaturan",
    title: "Pengaturan",
    description: "Atur konfigurasi website seperti nama, deskripsi, dan kontak.",
    icon: "⚙️",
  },
];

const TUTORIAL_STORAGE_KEY = "admin_tutorial_completed";

interface AdminTutorialWizardProps {
  forceShow?: boolean;
  onClose?: () => void;
}

const AdminTutorialWizard: React.FC<AdminTutorialWizardProps> = ({ forceShow, onClose }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [tooltipPos, setTooltipPos] = useState<{ top: number; left: number; placement: "top" | "bottom" }>({ top: 0, left: 0, placement: "bottom" });
  const [targetRect, setTargetRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (forceShow) {
      setIsOpen(true);
      setCurrentStep(0);
      return;
    }
    const completed = localStorage.getItem(TUTORIAL_STORAGE_KEY);
    if (!completed) {
      setIsOpen(true);
    }
  }, [forceShow]);

  const positionTooltip = useCallback((stepIndex: number) => {
    const step = tutorialSteps[stepIndex];
    const el = document.querySelector(`[data-tutorial="${step.targetId}"]`);
    if (!el) return;

    const rect = el.getBoundingClientRect();
    setTargetRect(rect);

    // Scroll element into view
    el.scrollIntoView({ behavior: "smooth", block: "center" });

    // Wait for scroll to finish
    setTimeout(() => {
      const updatedRect = el.getBoundingClientRect();
      setTargetRect(updatedRect);

      const tooltipWidth = 360;
      const tooltipHeight = 200;
      const gap = 16;

      let top: number;
      let placement: "top" | "bottom";

      // Prefer bottom, but if not enough space use top
      if (updatedRect.bottom + gap + tooltipHeight > window.innerHeight) {
        top = updatedRect.top - gap - tooltipHeight;
        placement = "top";
      } else {
        top = updatedRect.bottom + gap;
        placement = "bottom";
      }

      let left = updatedRect.left + updatedRect.width / 2 - tooltipWidth / 2;
      left = Math.max(16, Math.min(left, window.innerWidth - tooltipWidth - 16));

      setTooltipPos({ top, left, placement });
    }, 350);
  }, []);

  useEffect(() => {
    if (isOpen) {
      positionTooltip(currentStep);
    }
  }, [isOpen, currentStep, positionTooltip]);

  // Reposition on resize
  useEffect(() => {
    if (!isOpen) return;
    const handleResize = () => positionTooltip(currentStep);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [isOpen, currentStep, positionTooltip]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
    setTargetRect(null);
    localStorage.setItem(TUTORIAL_STORAGE_KEY, "true");
    onClose?.();
  }, [onClose]);

  const handleNext = () => {
    if (currentStep < tutorialSteps.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) setCurrentStep((s) => s - 1);
  };

  const handleSkip = () => {
    handleClose();
  };

  if (!isOpen) return null;

  const step = tutorialSteps[currentStep];

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay with spotlight cutout */}
          <div className="fixed inset-0 z-[200]" onClick={handleClose}>
            <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <mask id="spotlight-mask">
                  <rect width="100%" height="100%" fill="white" />
                  {targetRect && (
                    <rect
                      x={targetRect.left - 6}
                      y={targetRect.top - 6}
                      width={targetRect.width + 12}
                      height={targetRect.height + 12}
                      rx="12"
                      fill="black"
                    />
                  )}
                </mask>
              </defs>
              <rect
                width="100%"
                height="100%"
                fill="rgba(0,0,0,0.6)"
                mask="url(#spotlight-mask)"
              />
            </svg>
          </div>

          {/* Highlighted element border */}
          {targetRect && (
            <div
              className="fixed z-[201] pointer-events-none rounded-xl border-2 border-primary shadow-[0_0_0_4px_rgba(var(--primary),0.2)]"
              style={{
                top: targetRect.top - 6,
                left: targetRect.left - 6,
                width: targetRect.width + 12,
                height: targetRect.height + 12,
              }}
            />
          )}

          {/* Tooltip popover */}
          <motion.div
            key={currentStep}
            initial={{ opacity: 0, y: tooltipPos.placement === "bottom" ? -10 : 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ type: "spring", duration: 0.35 }}
            className="fixed z-[202] w-[360px] max-w-[calc(100vw-32px)]"
            style={{ top: tooltipPos.top, left: tooltipPos.left }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Arrow */}
            {targetRect && (
              <div
                className={`absolute left-1/2 -translate-x-1/2 w-4 h-4 bg-background border rotate-45 ${
                  tooltipPos.placement === "bottom"
                    ? "-top-2 border-b-0 border-r-0"
                    : "-bottom-2 border-t-0 border-l-0"
                }`}
              />
            )}

            <div className="bg-background border rounded-2xl shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-4 pb-1">
                <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                  <HelpCircle className="h-3.5 w-3.5" />
                  Tutorial Dashboard
                </div>
                <button onClick={handleClose} className="p-1 rounded-full hover:bg-muted transition-colors">
                  <X className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </div>

              {/* Step dots */}
              <div className="px-5 pt-1 pb-2 flex items-center gap-1">
                {tutorialSteps.map((_, i) => (
                  <div
                    key={i}
                    className={`h-1.5 rounded-full transition-all ${
                      i === currentStep
                        ? "w-4 bg-primary"
                        : i < currentStep
                        ? "w-1.5 bg-primary/40"
                        : "w-1.5 bg-muted-foreground/20"
                    }`}
                  />
                ))}
              </div>

              {/* Content */}
              <div className="px-5 py-4 flex items-start gap-4">
                <div className="text-3xl flex-shrink-0">{step.icon}</div>
                <div>
                  <h3 className="text-base font-bold text-foreground">{step.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </div>

              {/* Navigation */}
              <div className="flex items-center justify-between px-5 pb-4 gap-2">
                <button
                  onClick={handleSkip}
                  className="text-xs text-muted-foreground hover:text-foreground transition-colors"
                >
                  Lewati
                </button>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handlePrev}
                    disabled={currentStep === 0}
                    className="h-8 px-3 text-xs"
                  >
                    <ChevronLeft className="h-3.5 w-3.5 mr-1" />
                    Sebelumnya
                  </Button>
                  <Button
                    size="sm"
                    onClick={handleNext}
                    className="h-8 px-3 text-xs"
                  >
                    {currentStep === tutorialSteps.length - 1 ? "Selesai" : "Lanjut"}
                    {currentStep < tutorialSteps.length - 1 && <ChevronRight className="h-3.5 w-3.5 ml-1" />}
                  </Button>
                </div>

                <span className="text-xs text-muted-foreground whitespace-nowrap">
                  {currentStep + 1} / {tutorialSteps.length}
                </span>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>,
    document.body
  );
};

export { AdminTutorialWizard, TUTORIAL_STORAGE_KEY };
export default AdminTutorialWizard;

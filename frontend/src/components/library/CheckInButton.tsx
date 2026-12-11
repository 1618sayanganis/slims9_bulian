import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, Check, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDailyCheckin, useMemberPoints } from "@/hooks/useRewards";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface CheckInButtonProps {
  memberId: string;
}

const CheckInButton = ({ memberId }: CheckInButtonProps) => {
  const [showConfetti, setShowConfetti] = useState(false);
  const { data: points } = useMemberPoints(memberId);
  const checkin = useDailyCheckin();

  const today = format(new Date(), "yyyy-MM-dd");
  const hasCheckedIn = points?.last_checkin_date === today;

  const handleCheckin = async () => {
    try {
      const result = await checkin.mutateAsync(memberId);
      if (result[0]?.success) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2000);
      }
    } catch (error) {
      // Error handled in hook
    }
  };

  return (
    <div className="relative">
      <AnimatePresence>
        {showConfetti && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
          >
            <div className="flex gap-2">
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ y: 0, opacity: 1, rotate: 0 }}
                  animate={{ 
                    y: [-20, -40, -20],
                    opacity: [1, 1, 0],
                    rotate: [0, 180, 360],
                  }}
                  transition={{ 
                    duration: 1,
                    delay: i * 0.1,
                    ease: "easeOut",
                  }}
                >
                  <Sparkles className="w-4 h-4 text-yellow-400" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Button
        onClick={handleCheckin}
        disabled={hasCheckedIn || checkin.isPending}
        variant={hasCheckedIn ? "outline" : "default"}
        className={`w-full gap-2 ${hasCheckedIn ? "bg-green-500/10 border-green-500/30 text-green-500" : ""}`}
      >
        {checkin.isPending ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Memproses...
          </>
        ) : hasCheckedIn ? (
          <>
            <Check className="w-4 h-4" />
            Sudah Check-in Hari Ini
          </>
        ) : (
          <>
            <MapPin className="w-4 h-4" />
            Check-in Sekarang (+10 poin)
          </>
        )}
      </Button>

      {points?.streak_days ? (
        <p className="text-center text-xs text-muted-foreground mt-2">
          🔥 Streak: {points.streak_days} hari berturut-turut
        </p>
      ) : null}
    </div>
  );
};

export default CheckInButton;

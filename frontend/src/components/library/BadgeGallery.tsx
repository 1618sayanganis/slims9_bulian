import { motion } from "framer-motion";
import { 
  Award, Sparkles, BookOpen, Library, Heart, HeartHandshake, 
  Flame, Trophy, Medal, Lock
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useBadges, useMemberBadges, Badge as BadgeType } from "@/hooks/useRewards";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface BadgeGalleryProps {
  memberId: string;
}

const iconMap: Record<string, React.ReactNode> = {
  sparkles: <Sparkles className="w-6 h-6" />,
  "book-open": <BookOpen className="w-6 h-6" />,
  library: <Library className="w-6 h-6" />,
  heart: <Heart className="w-6 h-6" />,
  "heart-handshake": <HeartHandshake className="w-6 h-6" />,
  flame: <Flame className="w-6 h-6" />,
  trophy: <Trophy className="w-6 h-6" />,
  medal: <Medal className="w-6 h-6" />,
  award: <Award className="w-6 h-6" />,
};

const BadgeGallery = ({ memberId }: BadgeGalleryProps) => {
  const { data: allBadges = [], isLoading: isLoadingAll } = useBadges();
  const { data: earnedBadges = [], isLoading: isLoadingEarned } = useMemberBadges(memberId);

  const earnedCodes = new Set(earnedBadges.map((b) => b.badge_code));

  if (isLoadingAll || isLoadingEarned) {
    return <div className="animate-pulse h-64 bg-muted rounded-lg" />;
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Award className="w-5 h-5 text-primary" />
          Koleksi Badge ({earnedBadges.length}/{allBadges.length})
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {allBadges.map((badge, index) => {
            const isEarned = earnedCodes.has(badge.code);
            const earnedData = earnedBadges.find((b) => b.badge_code === badge.code);

            return (
              <motion.div
                key={badge.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`relative p-4 rounded-lg border text-center transition-all ${
                  isEarned 
                    ? "bg-primary/10 border-primary/30" 
                    : "bg-muted/50 border-border opacity-60"
                }`}
              >
                {!isEarned && (
                  <div className="absolute top-2 right-2">
                    <Lock className="w-3 h-3 text-muted-foreground" />
                  </div>
                )}

                <div className={`mx-auto w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                  isEarned 
                    ? "bg-primary text-primary-foreground" 
                    : "bg-muted text-muted-foreground"
                }`}>
                  {iconMap[badge.icon] || <Award className="w-6 h-6" />}
                </div>

                <h4 className="font-semibold text-sm">{badge.name}</h4>
                <p className="text-xs text-muted-foreground mt-1">
                  {badge.description}
                </p>

                {isEarned && earnedData && (
                  <Badge variant="secondary" className="mt-2 text-xs">
                    {format(new Date(earnedData.earned_at), "d MMM yyyy", { locale: id })}
                  </Badge>
                )}

                {!isEarned && badge.points_reward > 0 && (
                  <p className="text-xs text-primary mt-2">
                    +{badge.points_reward} poin
                  </p>
                )}
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default BadgeGallery;

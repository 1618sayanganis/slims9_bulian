import { motion } from "framer-motion";
import { Award, Flame, TrendingUp, ChevronRight } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  useMemberPoints, 
  useMemberBadges, 
  getLevelProgress, 
  getLevelColor, 
  getLevelLabel 
} from "@/hooks/useRewards";
import { Link } from "react-router-dom";

interface MemberRewardCardProps {
  memberId: string;
}

const MemberRewardCard = ({ memberId }: MemberRewardCardProps) => {
  const { data: points, isLoading: isLoadingPoints } = useMemberPoints(memberId);
  const { data: badges = [], isLoading: isLoadingBadges } = useMemberBadges(memberId);

  if (isLoadingPoints || isLoadingBadges) {
    return (
      <div className="animate-pulse bg-background/20 rounded-lg p-4 h-32" />
    );
  }

  if (!points) {
    return null;
  }

  const { progress, nextLevel, pointsToNext } = getLevelProgress(points.total_points);
  const recentBadges = badges.slice(0, 3);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mt-6 pt-6 border-t border-border/50"
    >
      {/* Level & Points */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`px-3 py-1 rounded-full bg-gradient-to-r ${getLevelColor(points.level)} text-white text-sm font-bold`}>
            {getLevelLabel(points.level)}
          </div>
          <div className="flex items-center gap-1 text-primary">
            <TrendingUp className="w-4 h-4" />
            <span className="font-bold">{points.total_points}</span>
            <span className="text-xs text-muted-foreground">poin</span>
          </div>
        </div>
        {points.streak_days > 0 && (
          <div className="flex items-center gap-1 text-orange-500">
            <Flame className="w-4 h-4" />
            <span className="text-sm font-medium">{points.streak_days} hari</span>
          </div>
        )}
      </div>

      {/* Progress to next level */}
      {nextLevel && (
        <div className="mb-4">
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>Progress ke {getLevelLabel(nextLevel)}</span>
            <span>{pointsToNext} poin lagi</span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>
      )}

      {/* Recent Badges */}
      {recentBadges.length > 0 && (
        <div className="flex items-center gap-2 mb-3">
          <Award className="w-4 h-4 text-muted-foreground" />
          <div className="flex gap-1">
            {recentBadges.map((mb) => (
              <Badge key={mb.id} variant="secondary" className="text-xs">
                {mb.badge?.name}
              </Badge>
            ))}
            {badges.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{badges.length - 3}
              </Badge>
            )}
          </div>
        </div>
      )}

      {/* Link to rewards page */}
      <Link 
        to={`/perpustakaan/rewards/${memberId}`}
        className="flex items-center justify-center gap-1 text-sm text-primary hover:underline"
      >
        Lihat Detail Reward
        <ChevronRight className="w-4 h-4" />
      </Link>
    </motion.div>
  );
};

export default MemberRewardCard;

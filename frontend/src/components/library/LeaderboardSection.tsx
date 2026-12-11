import { motion } from "framer-motion";
import { Trophy, User, Award, Medal } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useLeaderboard } from "@/hooks/useLeaderboard";
import { getLevelColor, getLevelLabel } from "@/hooks/useRewards";

interface LeaderboardSectionProps {
  currentMemberId?: string;
}

const LeaderboardSection = ({ currentMemberId }: LeaderboardSectionProps) => {
  const { data: leaderboard = [], isLoading } = useLeaderboard(20);

  if (isLoading) {
    return <div className="animate-pulse h-64 bg-muted rounded-lg" />;
  }

  if (leaderboard.length === 0) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="py-12 text-center">
          <Trophy className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Belum ada data leaderboard</p>
        </CardContent>
      </Card>
    );
  }

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1:
        return <Trophy className="w-5 h-5 text-yellow-500" />;
      case 2:
        return <Medal className="w-5 h-5 text-slate-400" />;
      case 3:
        return <Medal className="w-5 h-5 text-amber-600" />;
      default:
        return <span className="text-sm font-bold text-muted-foreground w-5 text-center">{rank}</span>;
    }
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Trophy className="w-5 h-5 text-primary" />
          Leaderboard
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {leaderboard.map((entry, index) => {
            const rank = index + 1;
            const isCurrentUser = entry.member_id === currentMemberId;

            return (
              <motion.div
                key={entry.member_id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.03 }}
                className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                  isCurrentUser 
                    ? "bg-primary/10 border border-primary/30" 
                    : rank <= 3 
                      ? "bg-muted" 
                      : "hover:bg-muted/50"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 flex justify-center">
                    {getRankIcon(rank)}
                  </div>
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={entry.photo_url || undefined} />
                    <AvatarFallback>
                      <User className="w-5 h-5" />
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className={`font-medium text-sm ${isCurrentUser ? "text-primary" : ""}`}>
                      {entry.full_name}
                      {isCurrentUser && <span className="text-xs ml-1">(Anda)</span>}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full bg-gradient-to-r ${getLevelColor(entry.level)} text-white`}>
                        {getLevelLabel(entry.level)}
                      </span>
                      {entry.badge_count > 0 && (
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Award className="w-3 h-3" />
                          {entry.badge_count}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg">{entry.total_points.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">poin</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};

export default LeaderboardSection;

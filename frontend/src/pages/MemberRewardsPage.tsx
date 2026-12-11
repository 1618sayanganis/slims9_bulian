import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Award, TrendingUp, Flame, History, Trophy, MapPin } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import CheckInButton from "@/components/library/CheckInButton";
import BadgeGallery from "@/components/library/BadgeGallery";
import PointHistory from "@/components/library/PointHistory";
import LeaderboardSection from "@/components/library/LeaderboardSection";
import { useMemberPoints, getLevelProgress, getLevelColor, getLevelLabel } from "@/hooks/useRewards";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

const MemberRewardsPage = () => {
  const { memberId } = useParams<{ memberId: string }>();
  const { data: points, isLoading: isLoadingPoints } = useMemberPoints(memberId);

  const { data: member } = useQuery({
    queryKey: ["member-detail", memberId],
    queryFn: async () => {
      if (!memberId) return null;
      const { data, error } = await supabase
        .from("members")
        .select("*")
        .eq("id", memberId)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    enabled: !!memberId,
  });

  if (!memberId) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-24 pb-16 max-w-7xl mx-auto px-6 text-center">
          <p className="text-muted-foreground">ID Anggota tidak valid</p>
          <Link to="/perpustakaan">
            <Button className="mt-4">Kembali ke Perpustakaan</Button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const { progress, nextLevel, pointsToNext } = points 
    ? getLevelProgress(points.total_points) 
    : { progress: 0, nextLevel: "silver", pointsToNext: 500 };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <section className="pt-24 pb-8">
        <div className="max-w-4xl mx-auto px-6">
          <Link to="/perpustakaan" className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground mb-6">
            <ArrowLeft className="w-4 h-4" />
            Kembali ke Perpustakaan
          </Link>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-2">
              Reward Anda
            </h1>
            {member && (
              <p className="text-muted-foreground">{member.full_name}</p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Stats Summary */}
      <section className="pb-8">
        <div className="max-w-4xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Level Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-card border-border h-full">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${points ? getLevelColor(points.level) : "from-amber-600 to-amber-800"} flex items-center justify-center`}>
                      <Award className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Level</p>
                      <p className="text-xl font-bold">{points ? getLevelLabel(points.level) : "Bronze"}</p>
                    </div>
                  </div>
                  {nextLevel && (
                    <div>
                      <div className="flex justify-between text-xs text-muted-foreground mb-1">
                        <span>Ke {getLevelLabel(nextLevel)}</span>
                        <span>{pointsToNext} poin</span>
                      </div>
                      <Progress value={progress} className="h-2" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>

            {/* Points Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-card border-border h-full">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Poin</p>
                      <p className="text-xl font-bold">{points?.total_points?.toLocaleString() || 0}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Poin tersedia: <span className="font-semibold text-foreground">{points?.current_points?.toLocaleString() || 0}</span>
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Streak Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-card border-border h-full">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center">
                      <Flame className="w-6 h-6 text-orange-500" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Streak</p>
                      <p className="text-xl font-bold">{points?.streak_days || 0} hari</p>
                    </div>
                  </div>
                  <CheckInButton memberId={memberId} />
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Tabs Content */}
      <section className="py-8">
        <div className="max-w-4xl mx-auto px-6">
          <Tabs defaultValue="badges" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-6">
              <TabsTrigger value="badges" className="flex items-center gap-2">
                <Award size={16} />
                <span className="hidden sm:inline">Badge</span>
              </TabsTrigger>
              <TabsTrigger value="history" className="flex items-center gap-2">
                <History size={16} />
                <span className="hidden sm:inline">Riwayat</span>
              </TabsTrigger>
              <TabsTrigger value="leaderboard" className="flex items-center gap-2">
                <Trophy size={16} />
                <span className="hidden sm:inline">Ranking</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="badges">
              <BadgeGallery memberId={memberId} />
            </TabsContent>

            <TabsContent value="history">
              <PointHistory memberId={memberId} />
            </TabsContent>

            <TabsContent value="leaderboard">
              <LeaderboardSection currentMemberId={memberId} />
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default MemberRewardsPage;

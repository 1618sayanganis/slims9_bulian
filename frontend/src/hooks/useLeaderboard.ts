import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface LeaderboardEntry {
  member_id: string;
  full_name: string;
  photo_url: string | null;
  total_points: number;
  level: string;
  badge_count: number;
}

export const useLeaderboard = (limit: number = 20) => {
  return useQuery({
    queryKey: ["leaderboard", limit],
    queryFn: async () => {
      // Get member points with member info
      const { data: pointsData, error: pointsError } = await supabase
        .from("member_points")
        .select(`
          member_id,
          total_points,
          level,
          member:members(full_name, photo_url)
        `)
        .order("total_points", { ascending: false })
        .limit(limit);

      if (pointsError) throw pointsError;

      // Get badge counts for each member
      const memberIds = pointsData?.map((p) => p.member_id) || [];
      
      const { data: badgeCounts, error: badgeError } = await supabase
        .from("member_badges")
        .select("member_id")
        .in("member_id", memberIds);

      if (badgeError) throw badgeError;

      // Count badges per member
      const badgeCountMap: Record<string, number> = {};
      badgeCounts?.forEach((b) => {
        badgeCountMap[b.member_id] = (badgeCountMap[b.member_id] || 0) + 1;
      });

      // Transform data
      const leaderboard: LeaderboardEntry[] = (pointsData || []).map((p) => ({
        member_id: p.member_id,
        full_name: (p.member as any)?.full_name || "Unknown",
        photo_url: (p.member as any)?.photo_url || null,
        total_points: p.total_points,
        level: p.level,
        badge_count: badgeCountMap[p.member_id] || 0,
      }));

      return leaderboard;
    },
  });
};

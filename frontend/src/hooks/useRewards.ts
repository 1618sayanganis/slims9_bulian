import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export interface MemberPoints {
  id: string;
  member_id: string;
  total_points: number;
  current_points: number;
  level: "bronze" | "silver" | "gold" | "platinum";
  streak_days: number;
  last_checkin_date: string | null;
  created_at: string;
  updated_at: string;
}

export interface PointTransaction {
  id: string;
  member_id: string;
  points: number;
  transaction_type: string;
  description: string | null;
  reference_id: string | null;
  created_at: string;
}

export interface Badge {
  id: string;
  code: string;
  name: string;
  description: string | null;
  icon: string;
  requirement_type: string;
  requirement_value: number;
  points_reward: number;
  created_at: string;
}

export interface MemberBadge {
  id: string;
  member_id: string;
  badge_code: string;
  earned_at: string;
  badge?: Badge;
}

export const useMemberPoints = (memberId: string | undefined) => {
  return useQuery({
    queryKey: ["member-points", memberId],
    queryFn: async () => {
      if (!memberId) return null;
      
      const { data, error } = await supabase
        .from("member_points")
        .select("*")
        .eq("member_id", memberId)
        .maybeSingle();

      if (error) throw error;
      return data as MemberPoints | null;
    },
    enabled: !!memberId,
  });
};

export const usePointTransactions = (memberId: string | undefined) => {
  return useQuery({
    queryKey: ["point-transactions", memberId],
    queryFn: async () => {
      if (!memberId) return [];
      
      const { data, error } = await supabase
        .from("point_transactions")
        .select("*")
        .eq("member_id", memberId)
        .order("created_at", { ascending: false })
        .limit(50);

      if (error) throw error;
      return data as PointTransaction[];
    },
    enabled: !!memberId,
  });
};

export const useBadges = () => {
  return useQuery({
    queryKey: ["badges"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("badges")
        .select("*")
        .order("requirement_value", { ascending: true });

      if (error) throw error;
      return data as Badge[];
    },
  });
};

export const useCreateBadge = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (badgeData: Omit<Badge, "id" | "created_at">) => {
      const { data, error } = await supabase
        .from("badges")
        .insert(badgeData)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Badge baru berhasil ditambahkan!");
      queryClient.invalidateQueries({ queryKey: ["badges"] });
    },
    onError: (error: Error) => {
      toast.error(`Gagal membuat badge: ${error.message}`);
    },
  });
};

export const useUpdateBadge = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...badgeData }: Partial<Badge> & { id: string }) => {
      const { data, error } = await supabase
        .from("badges")
        .update(badgeData)
        .eq("id", id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      toast.success("Badge berhasil diperbarui!");
      queryClient.invalidateQueries({ queryKey: ["badges"] });
    },
    onError: (error: Error) => {
      toast.error(`Gagal memperbarui badge: ${error.message}`);
    },
  });
};

export const useDeleteBadge = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("badges")
        .delete()
        .eq("id", id);

      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Badge berhasil dihapus!");
      queryClient.invalidateQueries({ queryKey: ["badges"] });
    },
    onError: (error: Error) => {
      toast.error(`Gagal menghapus badge: ${error.message}`);
    },
  });
};

export const useMemberBadges = (memberId: string | undefined) => {
  return useQuery({
    queryKey: ["member-badges", memberId],
    queryFn: async () => {
      if (!memberId) return [];
      
      const { data, error } = await supabase
        .from("member_badges")
        .select(`
          *,
          badge:badges(*)
        `)
        .eq("member_id", memberId)
        .order("earned_at", { ascending: false });

      if (error) throw error;
      return data as (MemberBadge & { badge: Badge })[];
    },
    enabled: !!memberId,
  });
};

export const useDailyCheckin = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (memberId: string) => {
      const { data, error } = await supabase
        .rpc("daily_checkin", { _member_id: memberId });

      if (error) throw error;
      return data as { success: boolean; message: string; points_earned: number; new_streak: number }[];
    },
    onSuccess: (data, memberId) => {
      const result = data[0];
      if (result.success) {
        toast.success(`${result.message} +${result.points_earned} poin! 🎉`, {
          description: `Streak: ${result.new_streak} hari`,
        });
        queryClient.invalidateQueries({ queryKey: ["member-points", memberId] });
        queryClient.invalidateQueries({ queryKey: ["point-transactions", memberId] });
        queryClient.invalidateQueries({ queryKey: ["member-badges", memberId] });
      } else {
        toast.info(result.message);
      }
    },
    onError: (error: Error) => {
      toast.error(`Gagal check-in: ${error.message}`);
    },
  });
};

type PointTransactionType = "checkin" | "borrow" | "return_ontime" | "donate" | "referral" | "membership_bonus" | "badge_reward" | "admin_adjustment";

export const useAddPoints = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      memberId,
      points,
      type,
      description,
      referenceId,
    }: {
      memberId: string;
      points: number;
      type: PointTransactionType;
      description?: string;
      referenceId?: string;
    }) => {
      const { error } = await supabase.rpc("add_points", {
        _member_id: memberId,
        _points: points,
        _type: type,
        _description: description || null,
        _reference_id: referenceId || null,
      });

      if (error) throw error;
    },
    onSuccess: (_, variables) => {
      toast.success(`${variables.points > 0 ? '+' : ''}${variables.points} poin berhasil ditambahkan!`);
      queryClient.invalidateQueries({ queryKey: ["member-points", variables.memberId] });
      queryClient.invalidateQueries({ queryKey: ["point-transactions", variables.memberId] });
    },
    onError: (error: Error) => {
      toast.error(`Gagal menambah poin: ${error.message}`);
    },
  });
};

export const useCheckBadges = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (memberId: string) => {
      const { error } = await supabase.rpc("check_and_award_badges", {
        _member_id: memberId,
      });

      if (error) throw error;
    },
    onSuccess: (_, memberId) => {
      queryClient.invalidateQueries({ queryKey: ["member-badges", memberId] });
    },
  });
};

// Calculate progress to next level
export const getLevelProgress = (totalPoints: number) => {
  const levels = [
    { level: "bronze", min: 0, max: 499 },
    { level: "silver", min: 500, max: 1499 },
    { level: "gold", min: 1500, max: 4999 },
    { level: "platinum", min: 5000, max: Infinity },
  ];

  const currentLevel = levels.find(
    (l) => totalPoints >= l.min && totalPoints <= l.max
  );

  if (!currentLevel) return { progress: 100, nextLevel: null, pointsToNext: 0 };

  const nextLevel = levels.find((l) => l.min > currentLevel.min);
  
  if (!nextLevel) {
    return { progress: 100, nextLevel: null, pointsToNext: 0 };
  }

  const pointsInLevel = totalPoints - currentLevel.min;
  const levelRange = nextLevel.min - currentLevel.min;
  const progress = Math.min((pointsInLevel / levelRange) * 100, 100);
  const pointsToNext = nextLevel.min - totalPoints;

  return { progress, nextLevel: nextLevel.level, pointsToNext };
};

export const getLevelColor = (level: string) => {
  switch (level) {
    case "bronze":
      return "from-amber-600 to-amber-800";
    case "silver":
      return "from-slate-300 to-slate-500";
    case "gold":
      return "from-yellow-400 to-yellow-600";
    case "platinum":
      return "from-cyan-300 to-cyan-500";
    default:
      return "from-gray-400 to-gray-600";
  }
};

export const getLevelLabel = (level: string) => {
  switch (level) {
    case "bronze":
      return "Bronze";
    case "silver":
      return "Silver";
    case "gold":
      return "Gold";
    case "platinum":
      return "Platinum";
    default:
      return level;
  }
};

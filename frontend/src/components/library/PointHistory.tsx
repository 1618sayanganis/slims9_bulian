import { motion } from "framer-motion";
import { 
  MapPin, BookOpen, Undo2, Gift, Users, Calendar, Award, Settings, 
  TrendingUp, TrendingDown
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePointTransactions } from "@/hooks/useRewards";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface PointHistoryProps {
  memberId: string;
}

const transactionIcons: Record<string, React.ReactNode> = {
  checkin: <MapPin className="w-4 h-4" />,
  borrow: <BookOpen className="w-4 h-4" />,
  return_ontime: <Undo2 className="w-4 h-4" />,
  donate: <Gift className="w-4 h-4" />,
  referral: <Users className="w-4 h-4" />,
  membership_bonus: <Calendar className="w-4 h-4" />,
  badge_reward: <Award className="w-4 h-4" />,
  admin_adjustment: <Settings className="w-4 h-4" />,
};

const transactionLabels: Record<string, string> = {
  checkin: "Check-in",
  borrow: "Pinjam Buku",
  return_ontime: "Kembalikan Tepat Waktu",
  donate: "Donasi Buku",
  referral: "Referral",
  membership_bonus: "Bonus Keanggotaan",
  badge_reward: "Bonus Badge",
  admin_adjustment: "Penyesuaian Admin",
};

const PointHistory = ({ memberId }: PointHistoryProps) => {
  const { data: transactions = [], isLoading } = usePointTransactions(memberId);

  if (isLoading) {
    return <div className="animate-pulse h-64 bg-muted rounded-lg" />;
  }

  if (transactions.length === 0) {
    return (
      <Card className="bg-card border-border">
        <CardContent className="py-12 text-center">
          <TrendingUp className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
          <p className="text-muted-foreground">Belum ada riwayat poin</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-primary" />
          Riwayat Poin
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {transactions.map((tx, index) => (
            <motion.div
              key={tx.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.02 }}
              className="flex items-center justify-between p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                  tx.points > 0 ? "bg-green-500/20 text-green-500" : "bg-red-500/20 text-red-500"
                }`}>
                  {transactionIcons[tx.transaction_type] || <TrendingUp className="w-4 h-4" />}
                </div>
                <div>
                  <p className="font-medium text-sm">
                    {tx.description || transactionLabels[tx.transaction_type] || tx.transaction_type}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {format(new Date(tx.created_at), "d MMMM yyyy, HH:mm", { locale: id })}
                  </p>
                </div>
              </div>
              <Badge 
                variant={tx.points > 0 ? "default" : "destructive"}
                className="font-bold"
              >
                {tx.points > 0 ? "+" : ""}{tx.points}
              </Badge>
            </motion.div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default PointHistory;

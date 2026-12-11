import { motion } from "framer-motion";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { User, Calendar, CreditCard, CheckCircle, XCircle } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Member } from "@/hooks/useMembers";
import MemberRewardCard from "./MemberRewardCard";
import logo from "@/assets/logo.png";

interface DigitalMemberCardProps {
  member: Member;
}

const DigitalMemberCard = ({ member }: DigitalMemberCardProps) => {
  const isActive = member.status === "active" && new Date(member.expires_at) > new Date();
  const expiresDate = format(new Date(member.expires_at), "dd MMMM yyyy", { locale: id });
  const joinedDate = format(new Date(member.joined_at), "dd MMMM yyyy", { locale: id });

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="w-full max-w-md mx-auto"
    >
      <Card className="relative overflow-hidden bg-gradient-to-br from-[hsl(222,70%,13%)] via-[hsl(222,60%,18%)] to-[hsl(222,50%,22%)] border-primary/30 shadow-2xl">
        {/* Decorative elements */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-primary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-primary/5 rounded-full blur-2xl translate-y-1/2 -translate-x-1/2" />
        
        <CardContent className="p-6 relative">
          {/* Header */}
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-3">
              <img src={logo} alt="Logo" className="h-10 w-auto" />
              <div>
                <h3 className="font-bold text-sm text-foreground">RUANG LITERASI</h3>
                <p className="text-xs text-muted-foreground">KALIURANG</p>
              </div>
            </div>
            <Badge 
              variant={isActive ? "default" : "destructive"}
              className="flex items-center gap-1"
            >
              {isActive ? (
                <>
                  <CheckCircle size={12} />
                  Aktif
                </>
              ) : (
                <>
                  <XCircle size={12} />
                  Tidak Aktif
                </>
              )}
            </Badge>
          </div>

          {/* Member ID Section */}
          <div className="bg-background/30 backdrop-blur-sm rounded-lg p-4 mb-6 border border-border/50">
            <div className="flex items-center gap-2 mb-2">
              <CreditCard className="w-4 h-4 text-primary" />
              <span className="text-xs text-muted-foreground uppercase tracking-wider">Nomor Anggota</span>
            </div>
            <p className="text-3xl font-bold text-primary tracking-wider">{member.member_id}</p>
          </div>

          {/* Member Info */}
          <div className="space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
                {member.photo_url ? (
                  <img 
                    src={member.photo_url} 
                    alt={member.full_name} 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-8 h-8 text-muted-foreground" />
                )}
              </div>
              <div className="flex-1">
                <h4 className="text-xl font-bold text-foreground">{member.full_name}</h4>
                <p className="text-sm text-muted-foreground">{member.email}</p>
              </div>
            </div>

            {/* Dates */}
            <div className="grid grid-cols-2 gap-4 pt-4 border-t border-border/50">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-3 h-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Bergabung</span>
                </div>
                <p className="text-sm font-medium text-foreground">{joinedDate}</p>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-3 h-3 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">Berlaku Hingga</span>
                </div>
                <p className="text-sm font-medium text-foreground">{expiresDate}</p>
              </div>
            </div>
          </div>

          {/* QR Code Placeholder */}
          <div className="mt-6 flex justify-center">
            <div className="bg-white p-3 rounded-lg">
              <QRCodeSVG
                value={JSON.stringify({
                  member_id: member.member_id,
                  full_name: member.full_name,
                  email: member.email,
                  status: member.status,
                  joined_at: member.joined_at,
                  expires_at: member.expires_at,
                })}
                size={96}
                level="M"
                fgColor="hsl(222, 70%, 13%)"
              />
            </div>
          </div>
          
          <p className="text-center text-xs text-muted-foreground mt-3">
            Scan QR ini untuk presensi kunjungan & verifikasi keanggotaan
          </p>

          {/* Reward Info */}
          <MemberRewardCard memberId={member.id} />
        </CardContent>
      </Card>
    </motion.div>
  );
};

export default DigitalMemberCard;

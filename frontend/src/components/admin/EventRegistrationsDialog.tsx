import { useEventRegistrations } from "@/hooks/useEvents";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, Users, Mail, Phone } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";

interface EventRegistrationsDialogProps {
  open: boolean;
  onClose: () => void;
  eventId: string;
  eventTitle: string;
}

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "outline" }> = {
  registered: { label: "Terdaftar", variant: "default" },
  confirmed: { label: "Dikonfirmasi", variant: "secondary" },
  cancelled: { label: "Dibatalkan", variant: "outline" },
};

const EventRegistrationsDialog: React.FC<EventRegistrationsDialogProps> = ({
  open,
  onClose,
  eventId,
  eventTitle,
}) => {
  const { data: registrations, isLoading } = useEventRegistrations(eventId);

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Peserta — {eventTitle}
          </DialogTitle>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-6 w-6 animate-spin text-primary" />
          </div>
        ) : !registrations?.length ? (
          <div className="text-center py-12 text-muted-foreground">
            Belum ada peserta terdaftar untuk event ini.
          </div>
        ) : (
          <>
            <p className="text-sm text-muted-foreground mb-4">
              Total: {registrations.length} peserta
            </p>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10">#</TableHead>
                  <TableHead>Nama</TableHead>
                  <TableHead>Kontak</TableHead>
                  <TableHead>Catatan</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Tanggal Daftar</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {registrations.map((reg, index) => (
                  <TableRow key={reg.id}>
                    <TableCell className="text-muted-foreground">{index + 1}</TableCell>
                    <TableCell className="font-medium">{reg.full_name}</TableCell>
                    <TableCell>
                      <div className="space-y-1 text-sm">
                        <div className="flex items-center gap-1.5">
                          <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                          <span>{reg.email}</span>
                        </div>
                        {reg.phone && (
                          <div className="flex items-center gap-1.5">
                            <Phone className="h-3.5 w-3.5 text-muted-foreground" />
                            <span>{reg.phone}</span>
                          </div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm text-muted-foreground line-clamp-2">
                        {reg.notes || "-"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Badge variant={statusLabels[reg.status]?.variant || "outline"}>
                        {statusLabels[reg.status]?.label || reg.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                      {format(new Date(reg.created_at), "d MMM yyyy HH:mm", { locale: id })}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default EventRegistrationsDialog;

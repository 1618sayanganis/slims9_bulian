import { useState } from "react";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CalendarIcon, Clock, Loader2 } from "lucide-react";
import { format, addDays } from "date-fns";
import { id as idLocale } from "date-fns/locale";
import { cn } from "@/lib/utils";
import { useFacilityBookings, useBookedSlots } from "@/hooks/useFacilityBookings";

interface FacilityBookingFormProps {
  facilityId: string;
  facilityName: string;
}

const timeSlots = [
  "08:00", "09:00", "10:00", "11:00", "12:00",
  "13:00", "14:00", "15:00", "16:00", "17:00",
  "18:00", "19:00", "20:00"
];

const FacilityBookingForm = ({ facilityId, facilityName }: FacilityBookingFormProps) => {
  const { createBooking } = useFacilityBookings();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const { data: bookedSlots = [] } = useBookedSlots(facilityId, selectedDate);
  
  const [formData, setFormData] = useState({
    booker_name: "",
    booker_email: "",
    booker_phone: "",
    organization_name: "",
    start_time: "",
    duration_hours: "1",
    purpose: "",
  });

  const getBookedTimeSlots = () => {
    const booked = new Set<string>();
    bookedSlots.forEach((slot) => {
      const startHour = parseInt(slot.start_time.split(":")[0]);
      for (let i = 0; i < slot.duration_hours; i++) {
        const hour = startHour + i;
        booked.add(`${hour.toString().padStart(2, "0")}:00`);
      }
    });
    return booked;
  };

  const bookedTimeSlots = getBookedTimeSlots();

  const isSlotAvailable = (time: string) => {
    if (!selectedDate) return false;
    
    const startHour = parseInt(time.split(":")[0]);
    const duration = parseInt(formData.duration_hours);
    
    // Check if all hours in the duration are available
    for (let i = 0; i < duration; i++) {
      const checkHour = startHour + i;
      if (checkHour >= 21) return false; // Beyond operating hours
      if (bookedTimeSlots.has(`${checkHour.toString().padStart(2, "0")}:00`)) return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate) return;

    await createBooking.mutateAsync({
      facility_id: facilityId,
      booker_name: formData.booker_name,
      booker_email: formData.booker_email,
      booker_phone: formData.booker_phone,
      organization_name: formData.organization_name || undefined,
      booking_date: format(selectedDate, "yyyy-MM-dd"),
      start_time: formData.start_time,
      duration_hours: parseInt(formData.duration_hours),
      purpose: formData.purpose,
    });

    const dateStr = format(selectedDate, "dd MMMM yyyy", { locale: idLocale });
    const waAdmin = "6282230920864";
    const waText = encodeURIComponent(
      `*Halo Admin Ruang Literasi Kaliurang, ada Pengajuan Booking Fasilitas Baru:*\n\n` +
      `🏢 *Fasilitas:* ${facilityName}\n` +
      `👤 *Nama:* ${formData.booker_name}\n` +
      `📧 *Email:* ${formData.booker_email}\n` +
      `📱 *WhatsApp:* ${formData.booker_phone}\n` +
      (formData.organization_name ? `🏛️ *Organisasi/Instansi:* ${formData.organization_name}\n` : "") +
      `📅 *Tanggal:* ${dateStr}\n` +
      `⏰ *Waktu:* ${formData.start_time} (${formData.duration_hours} jam)\n` +
      `🎯 *Keperluan:* ${formData.purpose}\n\n` +
      `Mohon dikonfirmasi ketersediaan dan statusnya. Terima kasih.`
    );

    // Open WhatsApp in new tab for direct notification
    window.open(`https://wa.me/${waAdmin}?text=${waText}`, "_blank");

    // Reset form
    setFormData({
      booker_name: "",
      booker_email: "",
      booker_phone: "",
      organization_name: "",
      start_time: "",
      duration_hours: "1",
      purpose: "",
    });
    setSelectedDate(undefined);
  };

  return (
    <Card className="bg-card border-border">
      <CardHeader>
        <CardTitle className="text-xl">Booking {facilityName}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Contact Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Nama Lengkap <span className="text-primary">*</span>
              </label>
              <Input
                required
                value={formData.booker_name}
                onChange={(e) => setFormData({ ...formData, booker_name: e.target.value })}
                placeholder="Nama Anda"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Email <span className="text-primary">*</span>
              </label>
              <Input
                type="email"
                required
                value={formData.booker_email}
                onChange={(e) => setFormData({ ...formData, booker_email: e.target.value })}
                placeholder="email@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                No. WhatsApp <span className="text-primary">*</span>
              </label>
              <Input
                required
                value={formData.booker_phone}
                onChange={(e) => setFormData({ ...formData, booker_phone: e.target.value })}
                placeholder="08xxxxxxxxxx"
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">
                Nama Organisasi/Kelompok
              </label>
              <Input
                value={formData.organization_name}
                onChange={(e) => setFormData({ ...formData, organization_name: e.target.value })}
                placeholder="Opsional"
              />
            </div>
          </div>

          {/* Date and Time */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">
                Tanggal <span className="text-primary">*</span>
              </label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      "w-full justify-start text-left font-normal",
                      !selectedDate && "text-muted-foreground"
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {selectedDate ? format(selectedDate, "dd MMM yyyy", { locale: idLocale }) : "Pilih tanggal"}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={setSelectedDate}
                    disabled={(date) => date < new Date() || date > addDays(new Date(), 30)}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Jam Mulai <span className="text-primary">*</span>
              </label>
              <Select
                value={formData.start_time}
                onValueChange={(value) => setFormData({ ...formData, start_time: value })}
                disabled={!selectedDate}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Pilih jam" />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((time) => (
                    <SelectItem
                      key={time}
                      value={time}
                      disabled={!isSlotAvailable(time)}
                    >
                      <span className="flex items-center gap-2">
                        <Clock size={14} />
                        {time}
                        {bookedTimeSlots.has(time) && " (Terisi)"}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">
                Durasi <span className="text-primary">*</span>
              </label>
              <Select
                value={formData.duration_hours}
                onValueChange={(value) => setFormData({ ...formData, duration_hours: value })}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">1 Jam</SelectItem>
                  <SelectItem value="2">2 Jam</SelectItem>
                  <SelectItem value="3">3 Jam (Maksimal)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Purpose */}
          <div>
            <label className="block text-sm font-medium mb-1">
              Keperluan/Tujuan <span className="text-primary">*</span>
            </label>
            <Textarea
              required
              value={formData.purpose}
              onChange={(e) => setFormData({ ...formData, purpose: e.target.value })}
              placeholder="Jelaskan keperluan penggunaan fasilitas..."
              rows={3}
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={createBooking.isPending || !selectedDate || !formData.start_time}
          >
            {createBooking.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Mengirim...
              </>
            ) : (
              "Kirim Permintaan Booking"
            )}
          </Button>

          <p className="text-xs text-muted-foreground text-center">
            * Booking akan dikonfirmasi oleh admin melalui email/WhatsApp
          </p>
        </form>
      </CardContent>
    </Card>
  );
};

export default FacilityBookingForm;

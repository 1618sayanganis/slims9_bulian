import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { 
  ChevronLeft, 
  ChevronRight, 
  Calendar as CalendarIcon, 
  Users, 
  Home, 
  Search, 
  Filter,
  MapPin,
  Clock,
  Sparkles
} from "lucide-react";
import { format, parseISO, isSameMonth, setMonth, setYear } from "date-fns";
import { id } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Event } from "@/hooks/useEvents";

interface RoomScheduleDashboardProps {
  events: Event[];
  isLoading?: boolean;
}

// Fallback dummy schedule if database events are empty or for previewing full mock
const SAMPLE_SCHEDULES = [
  {
    id: "demo-1",
    day: "01",
    monthName: "AGU",
    dayName: "Sabtu",
    time: "15.30-17.30 WIB",
    organizer: "Tim Program RLK",
    organizerRole: "Ruang Literasi Kaliurang",
    title: "School of Thought",
    description: "Diskusi dan kelas pemikiran",
    type: "public",
    typeLabel: "TERBUKA UNTUK UMUM",
    room: "Plaza Fisipol RLK",
    status: "completed",
    statusLabel: "Selesai",
    statusVariant: "success",
  },
  {
    id: "demo-2",
    day: "06",
    monthName: "AGU",
    dayName: "Kamis",
    time: "13.30-16.00 WIB",
    organizer: "Tim Program RLK",
    organizerRole: "Ruang Literasi Kaliurang",
    title: "Diskusi Publik Buku Murah",
    description: "Talkshow dan diskusi terbuka",
    type: "public",
    typeLabel: "TERBUKA UNTUK UMUM",
    room: "Studio Surya Paloh",
    status: "completed",
    statusLabel: "Selesai",
    statusVariant: "success",
  },
  {
    id: "demo-3",
    day: "08",
    monthName: "AGU",
    dayName: "Sabtu",
    time: "10.00-11.00 WIB",
    organizer: "Tim Literasi Anak",
    organizerRole: "Ruang Literasi Kaliurang",
    title: "Hari Imajinasi",
    description: 'Mendongeng "Si Kanan dan Si Kiri"',
    type: "public",
    typeLabel: "TERBUKA UNTUK UMUM",
    room: "Studio Surya Paloh",
    status: "completed",
    statusLabel: "Selesai",
    statusVariant: "success",
  },
  {
    id: "demo-4",
    day: "16",
    monthName: "AGU",
    dayName: "Minggu",
    time: "09.00-12.00 WIB",
    organizer: "Komunitas Foto Merapi",
    organizerRole: "Kolaborator kegiatan",
    title: "Workshop Fotografi Dasar",
    description: "Pelatihan komunitas",
    type: "internal",
    typeLabel: "INTERNAL",
    room: "Ruang Belajar 2",
    status: "confirmed",
    statusLabel: "Dikonfirmasi",
    statusVariant: "info",
  },
  {
    id: "demo-5",
    day: "22",
    monthName: "AGU",
    dayName: "Sabtu",
    time: "10.00-11.00 WIB",
    organizer: "Tim Literasi Anak",
    organizerRole: "Ruang Literasi Kaliurang",
    title: "Hari Imajinasi: Literasi Anak",
    description: "Kelas kreatif untuk anak",
    type: "public",
    typeLabel: "TERBUKA UNTUK UMUM",
    room: "Studio Surya Paloh",
    status: "scheduled",
    statusLabel: "Terjadwal",
    statusVariant: "warning",
  },
  {
    id: "demo-6",
    day: "27",
    monthName: "AGU",
    dayName: "Kamis",
    time: "18.30-21.00 WIB",
    organizer: "Forum Pemuda Kaliurang",
    organizerRole: "Kolaborator kegiatan",
    title: "Temu Komunitas",
    description: "Diskusi dan koordinasi relawan",
    type: "internal",
    typeLabel: "INTERNAL",
    room: "Plaza RLK",
    status: "confirmed",
    statusLabel: "Dikonfirmasi",
    statusVariant: "info",
  },
  {
    id: "demo-7",
    day: "30",
    monthName: "AGU",
    dayName: "Minggu",
    time: "10.00-12.00 WIB",
    organizer: "Tim Program Anak RLK",
    organizerRole: "Ruang Literasi Kaliurang",
    title: "Mabar Catur",
    description: "Aktivitas anak usia 6-17 tahun",
    type: "public",
    typeLabel: "TERBUKA UNTUK UMUM",
    room: "Studio Surya Paloh",
    status: "scheduled",
    statusLabel: "Terjadwal",
    statusVariant: "warning",
  },
  {
    id: "demo-8",
    day: "31",
    monthName: "AGU",
    dayName: "Senin",
    time: "13.00-16.00 WIB",
    organizer: "SMA Tunas Bangsa",
    organizerRole: "Kolaborator kegiatan",
    title: "Pelatihan Jurnalistik Siswa",
    description: "Workshop dan praktik menulis",
    type: "internal",
    typeLabel: "INTERNAL",
    room: "Ruang Belajar 1",
    status: "pending",
    statusLabel: "Menunggu",
    statusVariant: "pending",
  },
];

export const RoomScheduleDashboard = ({ events }: RoomScheduleDashboardProps) => {
  // Current month reference (Default: August 2026 as in mockup, or current date)
  const [selectedDate, setSelectedDate] = useState<Date>(new Date(2026, 7, 1)); // Month 7 is August (0-indexed)
  const [filterType, setFilterType] = useState<"all" | "public" | "internal">("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Filter events by selected month/year, fallback to all/sample if needed
  const displayItems = useMemo(() => {
    if (events && events.length > 0) {
      // Filter events by selected month & year
      const filteredByMonth = events.filter((ev) => {
        try {
          const d = parseISO(ev.start_date);
          return isSameMonth(d, selectedDate);
        } catch {
          return true;
        }
      });

      const targetEvents = filteredByMonth.length > 0 ? filteredByMonth : events;

      return targetEvents.map((ev) => {
        const d = parseISO(ev.start_date);
        const isInternal = ev.description?.toLowerCase().includes("internal") || false;
        
        let statusVariant = "info";
        let statusLabel = "Terjadwal";
        if (ev.status === "completed") {
          statusVariant = "success";
          statusLabel = "Selesai";
        } else if (ev.status === "ongoing") {
          statusVariant = "warning";
          statusLabel = "Berlangsung";
        } else if (ev.status === "upcoming") {
          statusVariant = "info";
          statusLabel = "Dikonfirmasi";
        }

        // Clean description for table display (short snippet)
        const cleanDesc = ev.description ? ev.description.replace(/\s+/g, ' ').trim() : "";

        return {
          id: ev.id,
          day: format(d, "dd"),
          monthName: format(d, "MMM", { locale: id }).toUpperCase(),
          dayName: format(d, "EEEE", { locale: id }),
          time: "10.00–12.00 WIB",
          organizer: "Ruang Literasi Kaliurang",
          organizerRole: "Penyelenggara Kegiatan",
          title: ev.title,
          description: cleanDesc,
          type: isInternal ? "internal" : "public",
          typeLabel: isInternal ? "INTERNAL" : "TERBUKA UNTUK UMUM",
          room: ev.location || "Ruang Literasi Kaliurang",
          status: ev.status,
          statusLabel: statusLabel,
          statusVariant: statusVariant,
        };
      });
    }
    return SAMPLE_SCHEDULES;
  }, [events, selectedDate]);

  const filteredItems = useMemo(() => {
    return displayItems.filter((item) => {
      const matchType = 
        filterType === "all" ? true :
        filterType === "public" ? item.type === "public" :
        item.type === "internal";

      const matchSearch = searchQuery.trim() === "" ||
        item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.organizer.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.room.toLowerCase().includes(searchQuery.toLowerCase());

      return matchType && matchSearch;
    });
  }, [displayItems, filterType, searchQuery]);

  const stats = useMemo(() => {
    const total = displayItems.length;
    const terbuka = displayItems.filter((i) => i.type === "public").length;
    const internal = displayItems.filter((i) => i.type === "internal").length;
    return { total, terbuka, internal };
  }, [displayItems]);

  const handlePrevMonth = () => {
    setSelectedDate((prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  const handleNextMonth = () => {
    setSelectedDate((prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const currentMonthDisplay = format(selectedDate, "MMMM yyyy", { locale: id });

  return (
    <div className="w-full bg-card dark:bg-[#0a1120] text-card-foreground dark:text-slate-100 rounded-2xl p-6 md:p-10 shadow-xl dark:shadow-2xl border border-border dark:border-slate-800/80 my-8 transition-colors">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-border dark:border-slate-800">
        <div>
          <span className="text-xs uppercase tracking-widest font-bold text-amber-600 dark:text-amber-500">
            AGENDA BULANAN
          </span>
          <h2 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground dark:text-white mt-1">
            Jadwal Event RLK
          </h2>
          <p className="text-muted-foreground dark:text-slate-400 text-sm md:text-base mt-2">
            Seluruh agenda kegiatan Ruang Literasi Kaliurang dalam satu bulan.
          </p>
        </div>

        {/* Month Selector */}
        <div className="flex items-center gap-2 self-start md:self-auto bg-muted/60 dark:bg-slate-900/90 p-1.5 rounded-xl border border-border dark:border-slate-800">
          <Button
            variant="ghost"
            size="icon"
            onClick={handlePrevMonth}
            className="h-9 w-9 text-muted-foreground hover:text-foreground dark:text-slate-400 dark:hover:text-white hover:bg-background/80 dark:hover:bg-slate-800 rounded-lg"
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>

          <div className="px-4 py-1.5 font-medium text-sm md:text-base text-foreground dark:text-slate-200 capitalize">
            {currentMonthDisplay}
          </div>

          <Button
            variant="ghost"
            size="icon"
            onClick={handleNextMonth}
            className="h-9 w-9 text-muted-foreground hover:text-foreground dark:text-slate-400 dark:hover:text-white hover:bg-background/80 dark:hover:bg-slate-800 rounded-lg"
          >
            <ChevronRight className="h-5 w-5" />
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 my-8">
        {/* Card 1: Total */}
        <div className="bg-muted/40 dark:bg-slate-900/60 border border-border dark:border-slate-800/90 rounded-2xl p-6 flex items-center justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
          <div>
            <p className="text-xs text-muted-foreground dark:text-slate-400 font-medium">Total agenda bulan ini</p>
            <p className="text-3xl md:text-4xl font-extrabold text-foreground dark:text-white mt-1">
              {stats.total} Agenda
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-600 dark:text-blue-400">
            <CalendarIcon className="w-6 h-6" />
          </div>
        </div>

        {/* Card 2: Terbuka */}
        <div className="bg-muted/40 dark:bg-slate-900/60 border border-border dark:border-slate-800/90 rounded-2xl p-6 flex items-center justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
          <div>
            <p className="text-xs text-muted-foreground dark:text-slate-400 font-medium">Dapat diikuti masyarakat umum</p>
            <p className="text-3xl md:text-4xl font-extrabold text-foreground dark:text-white mt-1">
              {stats.terbuka} Terbuka
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-600 dark:text-teal-400">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Card 3: Internal */}
        <div className="bg-muted/40 dark:bg-slate-900/60 border border-border dark:border-slate-800/90 rounded-2xl p-6 flex items-center justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
          <div>
            <p className="text-xs text-muted-foreground dark:text-slate-400 font-medium">Khusus peserta atau tim terkait</p>
            <p className="text-3xl md:text-4xl font-extrabold text-foreground dark:text-white mt-1">
              {stats.internal} Internal
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-500">
            <Home className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 mb-6">
        {/* Filter Pills */}
        <div className="flex items-center gap-2 bg-muted/60 dark:bg-slate-900/80 p-1.5 rounded-xl border border-border dark:border-slate-800 w-fit">
          <button
            onClick={() => setFilterType("all")}
            className={`px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center gap-2 ${
              filterType === "all"
                ? "bg-blue-600 text-white shadow-md"
                : "text-muted-foreground hover:text-foreground dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-blue-300"></span>
            Semua Agenda
          </button>
          <button
            onClick={() => setFilterType("public")}
            className={`px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center gap-2 ${
              filterType === "public"
                ? "bg-teal-700 text-white shadow-md"
                : "text-muted-foreground hover:text-foreground dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-teal-400"></span>
            Terbuka Untuk Umum
          </button>
          <button
            onClick={() => setFilterType("internal")}
            className={`px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all flex items-center gap-2 ${
              filterType === "internal"
                ? "bg-amber-600 text-white shadow-md"
                : "text-muted-foreground hover:text-foreground dark:text-slate-400 dark:hover:text-white"
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-amber-400"></span>
            Internal
          </button>
        </div>

        {/* Search Input */}
        <div className="flex items-center gap-3">
          <div className="relative flex-1 md:w-72">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground dark:text-slate-500" />
            <Input
              placeholder="Cari acara atau penyelenggara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 bg-background/80 dark:bg-slate-900/90 border-border dark:border-slate-800 text-foreground dark:text-slate-200 placeholder:text-muted-foreground dark:placeholder:text-slate-500 rounded-xl focus-visible:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-xl border border-border dark:border-slate-800/80 bg-background/50 dark:bg-slate-950/40 shadow-inner">
        <table className="w-full text-left text-sm table-fixed min-w-[850px]">
          <thead>
            <tr className="border-b border-border dark:border-slate-800/80 text-[11px] uppercase tracking-wider text-muted-foreground dark:text-slate-400 bg-muted/50 dark:bg-slate-900/50">
              <th className="py-4 px-4 font-semibold w-[180px]">TANGGAL</th>
              <th className="py-4 px-4 font-semibold w-[190px]">PENYELENGGARA / KOLABORATOR</th>
              <th className="py-4 px-4 font-semibold w-[260px]">BENTUK ACARA</th>
              <th className="py-4 px-4 font-semibold w-[150px]">KETERANGAN</th>
              <th className="py-4 px-4 font-semibold w-[180px]">TEMPAT</th>
              <th className="py-4 px-4 font-semibold w-[130px] text-right">STATUS</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60 dark:divide-slate-800/60">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-12 text-center text-muted-foreground dark:text-slate-500">
                  Tidak ada agenda yang cocok dengan pencarian atau filter.
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-muted/40 dark:hover:bg-slate-900/40 transition-colors group"
                >
                  {/* Date Column */}
                  <td className="py-4 px-4 align-top">
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col items-center justify-center w-11 h-11 shrink-0 rounded-xl bg-card dark:bg-slate-900 border border-border dark:border-slate-800 group-hover:border-primary/40 dark:group-hover:border-slate-700 shadow-xs">
                        <span className="text-base font-bold text-foreground dark:text-white leading-tight">
                          {item.day}
                        </span>
                        <span className="text-[10px] text-muted-foreground dark:text-slate-400 uppercase font-semibold">
                          {item.monthName}
                        </span>
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-foreground dark:text-slate-200 text-sm truncate">
                          {item.dayName}
                        </span>
                        <span className="text-xs text-muted-foreground dark:text-slate-500 whitespace-nowrap">
                          {item.time}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Organizer Column */}
                  <td className="py-4 px-4 align-top">
                    <div className="flex flex-col">
                      <span className="font-semibold text-foreground dark:text-slate-200 text-sm leading-snug">
                        {item.organizer}
                      </span>
                      <span className="text-xs text-muted-foreground dark:text-slate-500 mt-0.5">
                        {item.organizerRole}
                      </span>
                    </div>
                  </td>

                  {/* Event Details */}
                  <td className="py-4 px-4 align-top">
                    <div className="flex flex-col pr-2">
                      <span className="font-semibold text-foreground dark:text-white text-sm leading-snug line-clamp-2">
                        {item.title}
                      </span>
                      {item.description && (
                        <p className="text-xs text-muted-foreground dark:text-slate-400 mt-1 line-clamp-3 leading-relaxed">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </td>

                  {/* Type Badge */}
                  <td className="py-4 px-4 align-top">
                    {item.type === "public" ? (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold bg-teal-100 text-teal-800 border border-teal-300 dark:bg-teal-950/80 dark:text-teal-300 dark:border-teal-800/80 tracking-wide whitespace-nowrap">
                        TERBUKA UNTUK UMUM
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950/80 dark:text-amber-300 dark:border-amber-800/80 tracking-wide whitespace-nowrap">
                        INTERNAL
                      </span>
                    )}
                  </td>

                  {/* Room / Location */}
                  <td className="py-4 px-4 align-top text-foreground dark:text-slate-300">
                    <div className="flex items-start gap-2">
                      <span className="w-2 h-2 rounded-full bg-rose-500 mt-1.5 shrink-0"></span>
                      <span className="font-medium text-xs md:text-sm leading-snug line-clamp-2">
                        {item.room}
                      </span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="py-4 px-4 align-top text-right">
                    {item.statusVariant === "success" && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800 border border-emerald-300 dark:bg-emerald-950/70 dark:text-emerald-300 dark:border-emerald-800/80 whitespace-nowrap">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400"></span>
                        {item.statusLabel}
                      </span>
                    )}
                    {item.statusVariant === "info" && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-300 dark:bg-blue-950/70 dark:text-blue-300 dark:border-blue-800/80 whitespace-nowrap">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-500 dark:bg-blue-400"></span>
                        {item.statusLabel}
                      </span>
                    )}
                    {item.statusVariant === "warning" && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800 border border-amber-300 dark:bg-amber-950/70 dark:text-amber-300 dark:border-amber-800/80 whitespace-nowrap">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 dark:bg-amber-400"></span>
                        {item.statusLabel}
                      </span>
                    )}
                    {item.statusVariant === "pending" && (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800 border border-orange-300 dark:bg-orange-950/70 dark:text-orange-300 dark:border-orange-800/80 whitespace-nowrap">
                        <span className="w-1.5 h-1.5 rounded-full bg-orange-500 dark:bg-orange-400"></span>
                        {item.statusLabel}
                      </span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer Legend */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between text-xs text-muted-foreground dark:text-slate-500 mt-6 pt-4 border-t border-border dark:border-slate-900 gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-teal-500 dark:bg-teal-400"></span>
            <span><strong className="text-foreground dark:text-slate-300">Terbuka Untuk Umum</strong>: dapat diikuti masyarakat</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400"></span>
            <span><strong className="text-foreground dark:text-slate-300">Internal</strong>: khusus peserta atau tim terkait</span>
          </div>
        </div>

        <div>
          Jadwal diurutkan dari tanggal terdekat
        </div>
      </div>
    </div>
  );
};

export default RoomScheduleDashboard;

import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { Loader2, Calendar, MapPin } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useEvents, Event } from "@/hooks/useEvents";
import { Badge } from "@/components/ui/badge";
import RoomScheduleDashboard from "@/components/events/RoomScheduleDashboard";

const statusLabels: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  upcoming: { label: "Akan Datang", variant: "default" },
  ongoing: { label: "Berlangsung", variant: "secondary" },
  completed: { label: "Selesai", variant: "outline" },
  cancelled: { label: "Dibatalkan", variant: "destructive" },
};

const formatDateRange = (start: string, end: string) => {
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (start === end) {
    return format(startDate, "d MMMM yyyy", { locale: id });
  }
  if (startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear()) {
    return `${format(startDate, "d", { locale: id })}–${format(endDate, "d MMMM yyyy", { locale: id })}`;
  }
  return `${format(startDate, "d MMMM", { locale: id })} – ${format(endDate, "d MMMM yyyy", { locale: id })}`;
};

const EventCard = ({ event, index }: { event: Event; index: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{
        duration: 0.6,
        delay: index * 0.1,
        ease: [0.21, 0.47, 0.32, 0.98],
      }}
    >
      <Link to={`/event/${event.slug}`} className="group cursor-pointer block">
        <div className="relative overflow-hidden aspect-video mb-4 bg-muted rounded-lg">
          {event.image_url ? (
            <motion.img
              src={event.image_url}
              alt={event.title}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.6 }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              No Image
            </div>
          )}
          <div className="absolute top-3 left-3">
            <Badge variant={statusLabels[event.status]?.variant || "outline"}>
              {statusLabels[event.status]?.label || event.status}
            </Badge>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-2">
          <Calendar className="h-3.5 w-3.5" />
          <span>{formatDateRange(event.start_date, event.end_date)}</span>
        </div>
        <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
          {event.title}
        </h3>
        {event.location && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
            <MapPin className="h-3.5 w-3.5" />
            <span>{event.location}</span>
          </div>
        )}
      </Link>
    </motion.div>
  );
};

const EventsPage = () => {
  const headerRef = useRef<HTMLDivElement>(null);
  const isHeaderInView = useInView(headerRef, { once: true });
  const { data: events, isLoading, error } = useEvents();

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Hero Section with Watermark */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
          <span
            className="text-[15vw] font-bold tracking-tight opacity-[0.08] text-foreground whitespace-nowrap"
            style={{ letterSpacing: "-0.02em" }}
          >
            Event
          </span>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            ref={headerRef}
            initial={{ opacity: 0, y: 30 }}
            animate={isHeaderInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            transition={{ duration: 0.8, ease: [0.21, 0.47, 0.32, 0.98] }}
          >
            <h1 className="text-5xl md:text-7xl font-bold text-foreground">
              Event
            </h1>
            <p className="text-lg text-muted-foreground mt-4 max-w-2xl">
              Kegiatan dan acara spesial Ruang Literasi Kaliurang
            </p>
          </motion.div>
        </div>
      </section>

      {/* Events Grid */}
      <section className="py-8 px-6">
        <div className="max-w-7xl mx-auto space-y-16">
          {/* Dashboard Pemakaian Tempat / Jadwal Event RLK Sesuai Desain */}
          <RoomScheduleDashboard events={events || []} isLoading={isLoading} />

          {/* Cards Gallery View */}
          <div>
            <div className="mb-8">
              <h3 className="text-2xl font-bold text-foreground">Koleksi Event & Poster</h3>
              <p className="text-muted-foreground text-sm mt-1">Jelajahi detail informasi dan dokumentasi tiap kegiatan</p>
            </div>

            {isLoading ? (
              <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : error ? (
              <div className="text-center py-20">
                <p className="text-destructive">Gagal memuat data event</p>
              </div>
            ) : events?.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-muted-foreground">Belum ada event yang tersedia</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
                {events?.map((event, index) => (
                  <EventCard key={event.id} event={event} index={index} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default EventsPage;

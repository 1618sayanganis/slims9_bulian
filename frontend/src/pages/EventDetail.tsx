import { motion, useScroll, useTransform } from "framer-motion";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Calendar, MapPin, Users, Loader2, ChevronDown, ExternalLink } from "lucide-react";
import { useRef } from "react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useEventBySlug, useEvents } from "@/hooks/useEvents";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import ImageGallery from "@/components/shared/ImageGallery";
import EventRegistrationForm from "@/components/EventRegistrationForm";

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

const EventDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: event, isLoading, error } = useEventBySlug(slug || "");
  const { data: allEvents } = useEvents();
  const heroRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  const otherEvents = allEvents?.filter(e => e.slug !== slug).slice(0, 3) || [];

  const isRegistrationOpen = event?.status === "upcoming" || event?.status === "ongoing";
  const hasDeadlinePassed = event?.registration_deadline
    ? new Date(event.registration_deadline) < new Date()
    : false;
  const canRegister = isRegistrationOpen && !hasDeadlinePassed;

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="pt-24 pb-16 flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-accent" />
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-32 pb-20 px-6 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">Event Tidak Ditemukan</h1>
          <Link to="/event" className="text-accent hover:underline">
            Kembali ke Daftar Event
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      {/* Parallax Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <motion.div className="absolute inset-0" style={{ y, scale }}>
          {event.image_url ? (
            <img
              src={event.image_url}
              alt={event.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-muted" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/50 to-background" />
        </motion.div>

        <motion.div
          className="relative z-10 text-center px-6 max-w-5xl mx-auto"
          style={{ opacity }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="mb-6"
          >
            <Badge variant={statusLabels[event.status]?.variant || "outline"} className="text-sm">
              {statusLabels[event.status]?.label || event.status}
            </Badge>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="hero-title text-foreground mb-4"
          >
            {event.title}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="text-lg text-foreground/70"
          >
            {formatDateRange(event.start_date, event.end_date)}
          </motion.p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          style={{ opacity }}
          className="absolute bottom-8 left-8 flex items-center gap-2 text-sm text-foreground/70"
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
            <ChevronDown size={16} />
          </motion.div>
        </motion.div>
      </section>

      {/* Main Content */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <Link
              to="/event"
              className="inline-flex items-center gap-2 text-foreground/70 hover:text-foreground transition-colors"
            >
              <ArrowLeft size={18} />
              <span>Kembali ke Event</span>
            </Link>
          </motion.div>

          <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
            {/* Left Column - Sticky Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:w-1/3 lg:flex-shrink-0"
            >
              <div className="lg:sticky lg:top-32 space-y-6">
                <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
                  Detail Event
                </h2>

                {/* Event Info */}
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-foreground">Tanggal</p>
                      <p className="text-sm text-foreground/70">
                        {formatDateRange(event.start_date, event.end_date)}
                      </p>
                    </div>
                  </div>

                  {event.location && (
                    <div className="flex items-start gap-3">
                      <MapPin className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-foreground">Lokasi</p>
                        <p className="text-sm text-foreground/70">{event.location}</p>
                      </div>
                    </div>
                  )}

                  {event.capacity && (
                    <div className="flex items-start gap-3">
                      <Users className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium text-foreground">Kapasitas</p>
                        <p className="text-sm text-foreground/70">{event.capacity}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* External Registration Link */}
                {event.registration_link && canRegister && (
                  <a
                    href={event.registration_link}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <Button className="w-full gap-2">
                      Daftar via Link Eksternal
                      <ExternalLink className="h-4 w-4" />
                    </Button>
                  </a>
                )}
              </div>
            </motion.div>

            {/* Right Column - Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:w-2/3 space-y-8"
            >
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">{event.title}</h2>

              <div className="prose prose-lg prose-invert max-w-none">
                <p className="text-lg md:text-xl text-foreground/80 leading-relaxed whitespace-pre-line">
                  {event.description}
                </p>
              </div>

              {event.full_description && (
                <div className="space-y-4">
                  {event.full_description.split("\n\n").map((paragraph, index) => (
                    <p key={index} className="text-foreground/80 leading-relaxed whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}

              {/* Gallery */}
              {event.gallery && event.gallery.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="pt-8"
                >
                  <ImageGallery images={event.gallery} className="gap-4" />
                </motion.div>
              )}

              {/* Registration Form */}
              {canRegister && !event.registration_link && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="pt-8 border-t border-foreground/20"
                >
                  <h3 className="text-2xl font-bold text-foreground mb-6">
                    Daftar Event
                  </h3>
                  <EventRegistrationForm eventId={event.id} eventTitle={event.title} />
                </motion.div>
              )}

              {!canRegister && (
                <div className="pt-8 border-t border-foreground/20">
                  <p className="text-foreground/60">
                    {hasDeadlinePassed
                      ? "Batas pendaftaran telah berakhir."
                      : event.status === "completed"
                      ? "Event ini telah selesai."
                      : event.status === "cancelled"
                      ? "Event ini dibatalkan."
                      : ""}
                  </p>
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Other Events */}
      {otherEvents.length > 0 && (
        <section className="relative">
          <div className="relative min-h-[60vh] flex items-center">
            <div className="absolute inset-0">
              {otherEvents[0]?.image_url ? (
                <img
                  src={otherEvents[0].image_url}
                  alt={otherEvents[0].title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted" />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-background via-background/70 to-background/90" />
            </div>

            <div className="relative z-10 w-full py-20 px-6">
              <div className="max-w-7xl mx-auto">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                >
                  <p className="section-label mb-4">Event Lainnya</p>
                  <Link to={`/event/${otherEvents[0].slug}`} className="group">
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground group-hover:text-accent transition-colors">
                      {otherEvents[0].title}
                    </h2>
                  </Link>

                  {otherEvents.length > 1 && (
                    <div className="mt-12 flex flex-wrap gap-4">
                      {otherEvents.slice(1).map((evt) => (
                        <Link
                          key={evt.id}
                          to={`/event/${evt.slug}`}
                          className="px-6 py-3 border border-foreground/20 rounded-full text-sm hover:bg-foreground/10 transition-colors"
                        >
                          {evt.title}
                        </Link>
                      ))}
                    </div>
                  )}
                </motion.div>
              </div>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default EventDetail;

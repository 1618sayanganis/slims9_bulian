import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Calendar, MapPin, ArrowRight } from "lucide-react";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { useUpcomingEvents } from "@/hooks/useEvents";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

const formatDateRange = (start: string, end: string) => {
  const startDate = new Date(start);
  const endDate = new Date(end);
  if (start === end) {
    return format(startDate, "d MMMM yyyy", { locale: id });
  }
  if (startDate.getMonth() === endDate.getMonth() && startDate.getFullYear() === endDate.getFullYear()) {
    return `${format(startDate, "d", { locale: id })}–${format(endDate, "d MMMM yyyy", { locale: id })}`;
  }
  return `${format(startDate, "d MMM", { locale: id })} – ${format(endDate, "d MMM yyyy", { locale: id })}`;
};

const UpcomingEvents = () => {
  const { data: events, isLoading } = useUpcomingEvents(4);

  if (!isLoading && (!events || events.length === 0)) return null;

  return (
    <section id="events" className="py-24 px-6 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <span className="section-label">Upcoming</span>
          <div className="flex items-end justify-between mt-4">
            <h2 className="section-title">Event & Kegiatan</h2>
            <Link
              to="/event"
              className="text-sm text-primary hover:underline underline-offset-4 transition-all hidden sm:flex items-center gap-1"
            >
              Lihat Semua Event
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="flex gap-4">
                <Skeleton className="w-32 h-24 rounded-lg flex-shrink-0" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-32" />
                  <Skeleton className="h-5 w-full" />
                  <Skeleton className="h-4 w-24" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {events?.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
              >
                <Link
                  to={`/event/${(event as any).slug || event.id}`}
                  className="group flex gap-4 p-4 rounded-xl bg-background border border-border hover:border-primary/30 hover:shadow-lg transition-all duration-300"
                >
                  {/* Event Image */}
                  <div className="w-32 h-24 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                    {event.image_url ? (
                      <img
                        src={event.image_url}
                        alt={event.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Calendar className="h-6 w-6 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  {/* Event Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Calendar className="h-3.5 w-3.5 text-primary flex-shrink-0" />
                      <span className="text-xs text-primary font-medium">
                        {formatDateRange(event.start_date, event.end_date)}
                      </span>
                    </div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors line-clamp-2">
                      {event.title}
                    </h3>
                    {event.location && (
                      <div className="flex items-center gap-1.5 mt-1.5">
                        <MapPin className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground line-clamp-1">
                          {event.location}
                        </span>
                      </div>
                    )}
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}

        {/* Mobile "See All" link */}
        <div className="mt-8 text-center sm:hidden">
          <Link
            to="/event"
            className="text-sm text-primary hover:underline underline-offset-4 transition-all inline-flex items-center gap-1"
          >
            Lihat Semua Event
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
};

export default UpcomingEvents;

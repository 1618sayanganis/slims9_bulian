import { motion, useInView } from "framer-motion";
import { useRef, useState, useCallback, useEffect } from "react";
import { Link } from "react-router-dom";
import { Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import useEmblaCarousel from "embla-carousel-react";
import { useFacilities } from "@/hooks/useFacilities";
import { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";

const FacilityCard = ({ facility, index }: { facility: Tables<"facilities">; index: number }) => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ 
        duration: 0.6, 
        delay: index * 0.15,
        ease: [0.21, 0.47, 0.32, 0.98]
      }}
      className="min-w-0 shrink-0 grow-0 basis-full md:basis-1/2 lg:basis-1/3 pl-4"
    >
      <Link to={`/fasilitas/${facility.slug}`} className="group cursor-pointer block">
        <div className="relative overflow-hidden rounded-lg aspect-video mb-4 bg-muted">
          {facility.image_url ? (
            <motion.img
              src={facility.image_url}
              alt={facility.title}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.1 }}
              transition={{ duration: 0.6 }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              No Image
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
        </div>
        <span className="text-xs text-primary font-medium uppercase tracking-wider">
          {facility.category}
        </span>
        <h3 className="text-lg font-semibold mt-1 text-foreground group-hover:text-primary transition-colors duration-300">
          {facility.title}
        </h3>
      </Link>
    </motion.div>
  );
};

const Facilities = () => {
  const headerRef = useRef<HTMLDivElement>(null);
  const isHeaderInView = useInView(headerRef, { once: true });
  const { data: facilities, isLoading } = useFacilities();

  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    loop: false,
    skipSnaps: false,
  });

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    onSelect();
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <section id="facilities" className="py-24 px-6 bg-background">
      <div className="max-w-7xl mx-auto">
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 30 }}
          animate={isHeaderInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <div className="flex items-start justify-between">
            <div>
              <span className="section-label">Public Facilities</span>
              <h2 className="section-title mt-4">Fasilitas Publik</h2>
            </div>
            <div className="flex items-center gap-4">
              <Link
                to="/fasilitas"
                className="text-sm text-primary hover:underline underline-offset-4 transition-all hidden md:block"
              >
                Lihat Semua Fasilitas →
              </Link>
              {/* Navigation Buttons */}
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-12 w-12 rounded-full border-muted-foreground/30 bg-muted/50 hover:bg-muted disabled:opacity-30"
                  onClick={scrollPrev}
                  disabled={!canScrollPrev}
                >
                  <ChevronLeft className="h-5 w-5" />
                  <span className="sr-only">Previous</span>
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-12 w-12 rounded-full border-muted-foreground/30 bg-muted/50 hover:bg-muted disabled:opacity-30"
                  onClick={scrollNext}
                  disabled={!canScrollNext}
                >
                  <ChevronRight className="h-5 w-5" />
                  <span className="sr-only">Next</span>
                </Button>
              </div>
            </div>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : !facilities || facilities.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Belum ada fasilitas yang tersedia</p>
          </div>
        ) : (
          <div className="overflow-hidden" ref={emblaRef}>
            <div className="flex -ml-4">
              {facilities.map((facility, index) => (
                <FacilityCard
                  key={facility.id}
                  facility={facility}
                  index={index}
                />
              ))}
            </div>
          </div>
        )}

        {/* Mobile link */}
        <div className="mt-8 text-center md:hidden">
          <Link
            to="/fasilitas"
            className="text-sm text-primary hover:underline underline-offset-4 transition-all"
          >
            Lihat Semua Fasilitas →
          </Link>
        </div>
      </div>
    </section>
  );
};

export default Facilities;
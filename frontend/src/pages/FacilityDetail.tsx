import { useParams, Link, useNavigate } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowLeft, Loader2, CalendarDays, ChevronDown } from "lucide-react";
import { useRef, useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useFacilityBySlug, useFacilities } from "@/hooks/useFacilities";
import ImageGallery from "@/components/shared/ImageGallery";
import { Button } from "@/components/ui/button";
import FacilityBookingForm from "@/components/facility/FacilityBookingForm";

const FacilityDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: facility, isLoading, error } = useFacilityBySlug(slug || "");
  const { data: allFacilities } = useFacilities();
  const heroRef = useRef<HTMLDivElement>(null);

  // Scroll to top when navigating to different facility
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  // Get other facilities for "Related" section
  const otherFacilities = allFacilities?.filter(f => f.slug !== slug).slice(0, 3) || [];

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

  if (error || !facility) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-32 pb-20 px-6 text-center">
          <h1 className="text-2xl font-bold mb-4">Fasilitas tidak ditemukan</h1>
          <Link to="/fasilitas" className="text-accent hover:underline">
            Kembali ke Daftar Fasilitas
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-primary">
      <Header />
      
      {/* Parallax Hero Section */}
      <section ref={heroRef} className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Parallax Background Image */}
        <motion.div
          className="absolute inset-0"
          style={{ y, scale }}
        >
          {facility.image_url ? (
            <img
              src={facility.image_url}
              alt={facility.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-muted" />
          )}
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/50 to-background" />
        </motion.div>

        {/* Content with fade on scroll */}
        <motion.div
          className="relative z-10 text-center px-6 max-w-5xl mx-auto"
          style={{ opacity }}
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="section-label mb-6"
          >
            Fasilitas
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="hero-title text-foreground mb-8"
          >
            {facility.title}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="flex flex-wrap justify-center gap-4"
          >
            { facility.bookable ? (
              <Button
                size="lg"
                className="rounded-full px-8 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold"
                onClick={() => {
                  document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Book Now
              </Button>
            ) : (
              <Button
                variant="outline"
                size="lg"
                className="rounded-full px-8 border-foreground/20 text-foreground hover:bg-foreground/10"
                onClick={() => {
                  document.getElementById("details")?.scrollIntoView({ behavior: "smooth" });
                }}
              >
                Lihat Detail
              </Button>
            )}
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          style={{ opacity }}
          className="absolute bottom-8 left-8 flex items-center gap-2 text-sm text-foreground/70"
        >
          <span className="text-xs tracking-widest uppercase">Scroll</span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            <ChevronDown size={16} />
          </motion.div>
        </motion.div>
      </section>

      {/* Main Content - Two Column Layout */}
      <section id="details" className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-6">
          {/* Back Button */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-8"
          >
            <Link
              to="/fasilitas"
              className="inline-flex items-center gap-2 text-foreground/70 hover:text-foreground transition-colors"
            >
              <ArrowLeft size={18} />
              <span>Kembali</span>
            </Link>
          </motion.div>

          {/* Two Column Layout */}
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
            {/* Left Column - Title (Sticky) */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="lg:w-1/3 lg:flex-shrink-0"
            >
              <div className="lg:sticky lg:top-32">
                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
                  Detail Fasilitas
                </h1>
              </div>
            </motion.div>

            {/* Right Column - Content */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="lg:w-2/3 space-y-8"
            >
              {/* Facility Title */}
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">{facility.title}</h2>
              
              {/* Main Description */}
              <div className="prose prose-lg prose-invert max-w-none">
                <p className="text-lg md:text-xl text-foreground/80 leading-relaxed whitespace-pre-line">
                  {facility.description}
                </p>
              </div>

              {/* Operating Hours */}
              {facility.hours && (
                <p className="text-lg text-foreground/80">
                  Buka dari jam {facility.hours}
                </p>
              )}

              {/* Capacity */}
              {facility.capacity && (
                <p className="text-foreground/80">
                  Kapasitas: {facility.capacity}
                </p>
              )}

              {/* Amenities */}
              {facility.amenities && facility.amenities.length > 0 && (
                <div className="pt-4">
                  <h4 className="font-medium mb-3 text-foreground">Fasilitas Tersedia:</h4>
                  <ul className="grid grid-cols-2 gap-3">
                    {facility.amenities.map((amenity, index) => (
                      <li key={index} className="flex items-center gap-2 text-foreground/80">
                        <span className="w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
                        {amenity}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Gallery Section */}
              {facility.gallery && facility.gallery.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="pt-8"
                >
                  <ImageGallery images={facility.gallery} className="gap-4" />
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Booking Section */}
      {facility.bookable ? (
        <section id="booking" className="pb-20 md:pb-32 bg-primary">
          <div className="max-w-7xl mx-auto px-6">
            <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
              {/* Left Column - Title */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="lg:w-1/3 lg:flex-shrink-0"
              >
                <div className="flex items-center gap-3">
                  <CalendarDays className="h-6 w-6 text-accent" />
                  <h2 className="text-2xl md:text-3xl font-bold text-foreground">Booking</h2>
                </div>
              </motion.div>

              {/* Right Column - Form */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="lg:w-2/3"
              >
                <FacilityBookingForm facilityId={facility.id} facilityName={facility.title} />
              </motion.div>
            </div>
          </div>
        </section>
      ) : (
        <section id="booking" className="pb-20 md:pb-32">
          <div className="max-w-7xl mx-auto px-6">
            <div className="p-8 rounded-2xl bg-secondary/30 border border-border text-center max-w-2xl mx-auto">
              <CalendarDays className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-20" />
              <h3 className="text-xl font-semibold mb-2">Pemesanan Tidak Tersedia</h3>
              <p className="text-muted-foreground">
                Fasilitas ini saat ini tidak tersedia untuk pemesanan publik. 
                Silakan hubungi pengelola untuk informasi lebih lanjut jika Anda memiliki kebutuhan khusus.
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Related Facilities Section */}
      {otherFacilities.length > 0 && (
        <section className="relative">
          {/* Full-width Background Image of Next Facility */}
          <div className="relative min-h-[60vh] flex items-center">
            {/* Background */}
            <div className="absolute inset-0">
              {otherFacilities[0]?.image_url ? (
                <img
                  src={otherFacilities[0].image_url}
                  alt={otherFacilities[0].title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-muted" />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-primary via-primary/70 to-primary/90" />
            </div>

            {/* Content */}
            <div className="relative z-10 w-full py-20 px-6">
              <div className="max-w-7xl mx-auto">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                >
                  <p className="section-label mb-4">Fasilitas Lainnya</p>
                  <Link 
                    to={`/fasilitas/${otherFacilities[0].slug}`}
                    className="group"
                  >
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground group-hover:text-accent transition-colors">
                      {otherFacilities[0].title}
                    </h2>
                  </Link>

                  {/* Other facility links */}
                  {otherFacilities.length > 1 && (
                    <div className="mt-12 flex flex-wrap gap-4">
                      {otherFacilities.slice(1).map((fac) => (
                        <Link
                          key={fac.id}
                          to={`/fasilitas/${fac.slug}`}
                          className="px-6 py-3 border border-foreground/20 rounded-full text-sm hover:bg-foreground/10 transition-colors"
                        >
                          {fac.title}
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

export default FacilityDetail;
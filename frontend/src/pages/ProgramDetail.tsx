import { motion, useScroll, useTransform } from "framer-motion";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, Calendar, MapPin, Users, Loader2, ChevronDown } from "lucide-react";
import { useRef } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useProgramBySlug, usePrograms } from "@/hooks/usePrograms";
import ImageGallery from "@/components/shared/ImageGallery";

const ProgramDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: program, isLoading, error } = useProgramBySlug(slug || "");
  const { data: allPrograms } = usePrograms();
  const heroRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);

  // Get other programs for "Related" section
  const otherPrograms = allPrograms?.filter(p => p.slug !== slug).slice(0, 3) || [];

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

  if (error || !program) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="pt-32 pb-20 px-6 text-center">
          <h1 className="text-3xl font-bold text-foreground mb-4">Program Tidak Ditemukan</h1>
          <Link to="/program" className="text-accent hover:underline">
            Kembali ke Daftar Program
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
          {program.image_url ? (
            <img
              src={program.image_url}
              alt={program.title}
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
            Program
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="hero-title text-foreground mb-8"
          >
            {program.title}
          </motion.h1>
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
      <section className="py-16 md:py-24">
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
              to="/program" 
              className="inline-flex items-center gap-2 text-foreground/70 hover:text-foreground transition-colors"
            >
              <ArrowLeft size={18} />
              <span>Kembali ke Program</span>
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
                  Detail Program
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
              {/* Program Title */}
              <h2 className="text-2xl md:text-3xl font-bold text-foreground">{program.title}</h2>

              {/* Main Description */}
              <div className="prose prose-lg prose-invert max-w-none">
                <p className="text-lg md:text-xl text-foreground/80 leading-relaxed whitespace-pre-line">
                  {program.description}
                </p>
              </div>

              {/* Full Description */}
              {program.full_description && (
                <div className="space-y-4">
                  {program.full_description.split('\n\n').map((paragraph, index) => (
                    <p key={index} className="text-foreground/80 leading-relaxed whitespace-pre-line">
                      {paragraph}
                    </p>
                  ))}
                </div>
              )}

              {/* Schedule Info */}
              {program.schedule && (
                <p className="text-lg text-foreground/80">
                  Jadwal: {program.schedule}
                </p>
              )}

              {/* Program Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                {program.location && (
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-foreground">Lokasi</p>
                      <p className="text-sm text-foreground/70">{program.location}</p>
                    </div>
                  </div>
                )}
                
                {program.capacity && (
                  <div className="flex items-start gap-3">
                    <Users className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-foreground">Kapasitas</p>
                      <p className="text-sm text-foreground/70">{program.capacity}</p>
                    </div>
                  </div>
                )}

                {program.schedule && (
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-accent mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-foreground">Jadwal</p>
                      <p className="text-sm text-foreground/70">{program.schedule}</p>
                    </div>
                  </div>
                )}
              </div>

              {/* Facilitator */}
              {program.facilitator && (
                <div className="pt-4 border-t border-foreground/20">
                  <p className="text-foreground/70">
                    <span className="font-medium text-foreground">Fasilitator:</span> {program.facilitator}
                  </p>
                </div>
              )}

              {/* Gallery Section */}
              {program.gallery && program.gallery.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6 }}
                  className="pt-8"
                >
                  <ImageGallery images={program.gallery} className="gap-4" />
                </motion.div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Related Programs Section */}
      {otherPrograms.length > 0 && (
        <section className="relative">
          {/* Full-width Background Image of Next Program */}
          <div className="relative min-h-[60vh] flex items-center">
            {/* Background */}
            <div className="absolute inset-0">
              {otherPrograms[0]?.image_url ? (
                <img
                  src={otherPrograms[0].image_url}
                  alt={otherPrograms[0].title}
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
                  <p className="section-label mb-4">Program Lainnya</p>
                  <Link 
                    to={`/program/${otherPrograms[0].slug}`}
                    className="group"
                  >
                    <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold text-foreground group-hover:text-accent transition-colors">
                      {otherPrograms[0].title}
                    </h2>
                  </Link>

                  {/* Other program links */}
                  {otherPrograms.length > 1 && (
                    <div className="mt-12 flex flex-wrap gap-4">
                      {otherPrograms.slice(1).map((prog) => (
                        <Link
                          key={prog.id}
                          to={`/program/${prog.slug}`}
                          className="px-6 py-3 border border-foreground/20 rounded-full text-sm hover:bg-foreground/10 transition-colors"
                        >
                          {prog.title}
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

export default ProgramDetail;
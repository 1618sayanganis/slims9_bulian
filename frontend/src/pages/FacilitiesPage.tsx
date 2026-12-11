import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useFacilities } from "@/hooks/useFacilities";
import { Tables } from "@/integrations/supabase/types";

const FacilityCard = ({ facility, index }: { facility: Tables<"facilities">; index: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ 
        duration: 0.6, 
        delay: index * 0.1,
        ease: [0.21, 0.47, 0.32, 0.98]
      }}
    >
      <Link to={`/fasilitas/${facility.slug}`} className="group cursor-pointer block">
        <div className="relative overflow-hidden aspect-video mb-4 bg-muted rounded-lg">
          {facility.image_url ? (
            <motion.img
              src={facility.image_url}
              alt={facility.title}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.6 }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              No Image
            </div>
          )}
        </div>
        <h3 className="text-lg font-semibold text-foreground group-hover:text-primary transition-colors duration-300">
          {facility.title}
        </h3>
      </Link>
    </motion.div>
  );
};

const FacilitiesPage = () => {
  const headerRef = useRef<HTMLDivElement>(null);
  const isHeaderInView = useInView(headerRef, { once: true });
  const { data: facilities, isLoading, error } = useFacilities();

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section with Watermark */}
      <section className="relative pt-32 pb-20 px-6 overflow-hidden">
        {/* Large watermark text */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none">
          <span 
            className="text-[15vw] font-bold tracking-tight opacity-[0.08] text-foreground whitespace-nowrap"
            style={{ letterSpacing: '-0.02em' }}
          >
            Fasilitas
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
              Fasilitas
            </h1>
          </motion.div>
        </div>
      </section>

      {/* Facilities Grid */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <div className="text-center py-20">
              <p className="text-destructive">Gagal memuat data fasilitas</p>
            </div>
          ) : facilities?.length === 0 ? (
            <div className="text-center py-20">
              <p className="text-muted-foreground">Belum ada fasilitas yang tersedia</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-12">
              {facilities?.map((facility, index) => (
                <FacilityCard
                  key={facility.id}
                  facility={facility}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default FacilitiesPage;
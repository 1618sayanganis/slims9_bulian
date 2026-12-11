import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { usePrograms } from "@/hooks/usePrograms";
import { Tables } from "@/integrations/supabase/types";

const ProgramCard = ({ program, index }: { program: Tables<"programs">; index: number }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      className="group cursor-pointer"
    >
      <Link to={`/program/${program.slug}`}>
        <div className="relative overflow-hidden rounded-lg aspect-video mb-4 bg-muted">
          {program.image_url ? (
            <motion.img
              src={program.image_url}
              alt={program.title}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.1 }}
              transition={{ duration: 0.6 }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
              No Image
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/80 via-transparent to-transparent" />
          <h3 className="absolute bottom-4 left-4 right-4 text-xl font-semibold text-foreground">
            {program.title}
          </h3>
        </div>
      </Link>
    </motion.div>
  );
};

const Programs = () => {
  const { data: programs, isLoading } = usePrograms();

  // Show only first 6 programs on homepage
  const displayPrograms = programs?.slice(0, 6) || [];

  return (
    <section id="programs" className="py-24 px-6 bg-background">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <h2 className="section-title">Agenda Rutin</h2>
        </motion.div>

        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : displayPrograms.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground">Belum ada program yang tersedia</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayPrograms.map((program, index) => (
              <ProgramCard
                key={program.id}
                program={program}
                index={index}
              />
            ))}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mt-12"
        >
          <Link 
            to="/program" 
            className="inline-flex items-center gap-2 text-primary hover:underline underline-offset-4 font-medium"
          >
            Lihat Semua Program →
          </Link>
        </motion.div>
      </div>
    </section>
  );
};

export default Programs;
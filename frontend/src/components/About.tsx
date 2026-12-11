import { motion, useInView } from "framer-motion";
import { useRef } from "react";

const About = () => {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="content" className="py-24 px-6 bg-secondary/50">
      <motion.div
        ref={ref}
        initial={{ opacity: 0, y: 40 }}
        animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 }}
        transition={{ duration: 0.8 }}
        className="max-w-4xl mx-auto text-center"
      >
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="section-title mb-8"
        >
          Ruang Literasi Kaliurang
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-muted-foreground text-lg leading-relaxed mb-12"
        >
          Ruang Literasi Kaliurang adalah sebuah titik kumpul bersama (common ground) yang berbasis pada gerakan literasi membangun nalar kritis dengan membaca, menulis dan diskusi. RLK juga merupakan ruang belajar bersama bagi publik dalam metradisikan pendekatan dialogis dan membangun peradaban karakter manusia yang berintegritas.
        </motion.p>

        {/* Scrolling Text Marquee */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={isInView ? { opacity: 1 } : { opacity: 0 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="overflow-hidden py-8 border-y border-border"
        >
          <div className="flex whitespace-nowrap">
            <div className="animate-marquee flex items-center gap-8 text-xl md:text-2xl font-medium text-muted-foreground">
              <span>Belajar Sepanjang Hayat</span>
              <span className="text-primary">•</span>
              <span>Berbagi untuk Sesama</span>
              <span className="text-primary">→</span>
              <span>Membaca</span>
              <span className="text-primary">•</span>
              <span>Berdialog</span>
              <span className="text-primary">•</span>
              <span>Berkarya</span>
              <span className="text-primary">—</span>
              <span>Tumbuhkan Nalar, Teguhkan Akhlak</span>
              <span className="text-primary">→</span>
              <span>&nbsp;&nbsp;&nbsp;</span>
              <span>Belajar Sepanjang Hayat</span>
              <span className="text-primary">•</span>
              <span>Berbagi untuk Sesama</span>
              <span className="text-primary">→</span>
              <span>Membaca</span>
              <span className="text-primary">•</span>
              <span>Berdialog</span>
              <span className="text-primary">•</span>
              <span>Berkarya</span>
              <span className="text-primary">—</span>
              <span>Tumbuhkan Nalar, Teguhkan Akhlak</span>
              <span className="text-primary">→</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
};

export default About;

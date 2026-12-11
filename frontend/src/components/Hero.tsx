import { motion, useScroll, useTransform, useAnimation, useMotionTemplate } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { useRef, useEffect } from "react";
import heroImage from "@/assets/hero-building.jpg";

const Hero = () => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end start"],
  });

  const controls = useAnimation();

  useEffect(() => {
    controls.start("visible");
  }, [controls]);

  const handleHover = () => {
    controls.set("hidden");
    controls.start("visible");
  };

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.2]);
  const blurValue = useTransform(scrollYProgress, [0, 0.3], [6, 0]);
  const blurFilter = useMotionTemplate`blur(${blurValue}px)`;

  return (
    <section ref={ref} className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Parallax Background Image */}
      <motion.div
        className="absolute inset-0"
        style={{ y, scale }}
      >
        <motion.img
          src={heroImage}
          alt="Ruang Literasi Kaliurang Building"
          className="w-full h-full object-cover"
          style={{ filter: blurFilter }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background/20 via-background/30 to-background/80" />
      </motion.div>

      {/* Marquee Text */}
      <div className="absolute bottom-0 left-0 right-0 overflow-hidden pointer-events-none opacity-20">
        <div className="marquee-container">
          <span className="marquee-text">
            Literasi&nbsp;&nbsp;&nbsp;Literasi&nbsp;&nbsp;&nbsp;Literasi&nbsp;&nbsp;&nbsp;Literasi&nbsp;&nbsp;&nbsp;
            Literasi&nbsp;&nbsp;&nbsp;Literasi&nbsp;&nbsp;&nbsp;Literasi&nbsp;&nbsp;&nbsp;Literasi&nbsp;&nbsp;&nbsp;
          </span>
        </div>
      </div>

      {/* Content with fade on scroll */}
      <motion.div
        className="relative z-10 text-center px-6 max-w-5xl mx-auto"
        style={{ opacity }}
      >
        <motion.p
          className="section-label mb-6 cursor-default text-white"
          onMouseEnter={handleHover}
        >
          <motion.span
            initial="hidden"
            animate={controls}
            variants={{
              hidden: { opacity: 1 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.03,
                  delayChildren: 0.2,
                },
              },
            }}
            aria-label="Ruang Literasi dan Ekspresi Publik"
          >
            {Array.from("Ruang Literasi dan Ekspresi Publik").map((char, index) => (
              <motion.span
                key={index}
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1 },
                }}
              >
                {char}
              </motion.span>
            ))}
          </motion.span>
        </motion.p>

        <h1
          className="hero-title text-white mb-8 cursor-default"
          onMouseEnter={handleHover}
        >
          <motion.span
            initial="hidden"
            animate={controls}
            variants={{
              hidden: { opacity: 1 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.08,
                  delayChildren: 0.5,
                },
              },
            }}
            aria-label="Ruang Literasi"
          >
            {Array.from("Ruang Literasi").map((char, index) => (
              <motion.span
                key={index}
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1 },
                }}
              >
                {char}
              </motion.span>
            ))}
          </motion.span>
          <br />

          <motion.span
            initial="hidden"
            animate={controls}
            variants={{
              hidden: { opacity: 1 },
              visible: {
                opacity: 1,
                transition: {
                  staggerChildren: 0.08,
                  delayChildren: 0.5 + ("Ruang Literasi".length * 0.08),
                },
              },
            }}
            aria-label="Kaliurang"
          >
            {Array.from("Kaliurang").map((char, index) => (
              <motion.span
                key={index}
                variants={{
                  hidden: { opacity: 0 },
                  visible: { opacity: 1 },
                }}
              >
                {char}
              </motion.span>
            ))}
          </motion.span>
        </h1>

      </motion.div>

      {/* Scroll Indicator */}
      <motion.a
        href="#facilities"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        style={{ opacity }}
        className="absolute bottom-8 left-8 flex items-center gap-2 text-sm text-foreground/70 hover:text-foreground transition-colors group"
      >
        <span className="text-xs tracking-widest uppercase">Scroll</span>
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
        >
          <ChevronDown size={16} />
        </motion.div>
      </motion.a>
    </section>
  );
};

export default Hero;

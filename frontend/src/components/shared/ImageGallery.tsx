import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight } from "lucide-react";

interface ImageGalleryProps {
  images: string[];
  className?: string;
}

const ImageGallery: React.FC<ImageGalleryProps> = ({ images, className = "" }) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (!images || images.length === 0) return null;

  const openLightbox = (index: number) => setSelectedIndex(index);
  const closeLightbox = () => setSelectedIndex(null);

  const goToPrevious = () => {
    if (selectedIndex !== null) {
      setSelectedIndex(selectedIndex === 0 ? images.length - 1 : selectedIndex - 1);
    }
  };

  const goToNext = () => {
    if (selectedIndex !== null) {
      setSelectedIndex(selectedIndex === images.length - 1 ? 0 : selectedIndex + 1);
    }
  };

  // Masonry-style layout based on reference
  // First row: 2 large images (1:1 aspect ratio)
  // Second row: 3 smaller images
  const renderMasonryLayout = () => {
    if (images.length === 1) {
      return (
        <div className="grid grid-cols-1">
          <GalleryImage image={images[0]} index={0} onClick={openLightbox} aspectRatio="aspect-video" />
        </div>
      );
    }

    if (images.length === 2) {
      return (
        <div className="grid grid-cols-2 gap-2">
          {images.map((img, i) => (
            <GalleryImage key={i} image={img} index={i} onClick={openLightbox} aspectRatio="aspect-[4/3]" />
          ))}
        </div>
      );
    }

    if (images.length === 3) {
      return (
        <div className="grid grid-cols-2 gap-2">
          <GalleryImage image={images[0]} index={0} onClick={openLightbox} aspectRatio="aspect-[3/4] row-span-2" />
          <GalleryImage image={images[1]} index={1} onClick={openLightbox} aspectRatio="aspect-square" />
          <GalleryImage image={images[2]} index={2} onClick={openLightbox} aspectRatio="aspect-square" />
        </div>
      );
    }

    if (images.length === 4) {
      return (
        <div className="grid grid-cols-2 gap-2">
          {images.map((img, i) => (
            <GalleryImage key={i} image={img} index={i} onClick={openLightbox} aspectRatio="aspect-[4/3]" />
          ))}
        </div>
      );
    }

    // 5 or more images - masonry layout like reference
    return (
      <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
        {/* First row - 2 large images */}
        <div className="col-span-2 md:col-span-1 md:row-span-2">
          <GalleryImage image={images[0]} index={0} onClick={openLightbox} aspectRatio="aspect-[3/4] h-full" />
        </div>
        <GalleryImage image={images[1]} index={1} onClick={openLightbox} aspectRatio="aspect-square" />
        {images.length > 2 && (
          <GalleryImage image={images[2]} index={2} onClick={openLightbox} aspectRatio="aspect-square" />
        )}
        {/* Second row - remaining images */}
        {images.slice(3).map((img, i) => (
          <GalleryImage key={i + 3} image={img} index={i + 3} onClick={openLightbox} aspectRatio="aspect-[4/3]" />
        ))}
      </div>
    );
  };

  return (
    <>
      {/* Gallery Grid */}
      <div className={className}>
        {renderMasonryLayout()}
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {selectedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
            onClick={closeLightbox}
          >
            {/* Close Button */}
            <button
              className="absolute top-4 right-4 p-2 text-white/70 hover:text-white transition-colors z-10"
              onClick={closeLightbox}
            >
              <X size={32} />
            </button>

            {/* Navigation Buttons */}
            {images.length > 1 && (
              <>
                <button
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 text-white/70 hover:text-white transition-colors z-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToPrevious();
                  }}
                >
                  <ChevronLeft size={40} />
                </button>
                <button
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 text-white/70 hover:text-white transition-colors z-10"
                  onClick={(e) => {
                    e.stopPropagation();
                    goToNext();
                  }}
                >
                  <ChevronRight size={40} />
                </button>
              </>
            )}

            {/* Image */}
            <motion.img
              key={selectedIndex}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              src={images[selectedIndex]}
              alt={`Gallery image ${selectedIndex + 1}`}
              className="max-w-full max-h-[85vh] object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />

            {/* Image Counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70 text-sm">
              {selectedIndex + 1} / {images.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

// Helper component for gallery images with lazy loading
interface GalleryImageProps {
  image: string;
  index: number;
  onClick: (index: number) => void;
  aspectRatio: string;
}

const GalleryImage: React.FC<GalleryImageProps> = ({ image, index, onClick, aspectRatio }) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const imgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "100px", threshold: 0.01 }
    );

    if (imgRef.current) {
      observer.observe(imgRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <motion.div
      ref={imgRef}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.1 }}
      className={`relative ${aspectRatio} rounded-lg overflow-hidden cursor-pointer group bg-muted`}
      onClick={() => onClick(index)}
    >
      {/* Placeholder */}
      {!isLoaded && (
        <div className="absolute inset-0 bg-gradient-to-br from-muted to-muted-foreground/10 animate-pulse" />
      )}
      
      {/* Lazy loaded image */}
      {isInView && (
        <img
          src={image}
          alt={`Gallery image ${index + 1}`}
          loading="lazy"
          decoding="async"
          onLoad={() => setIsLoaded(true)}
          className={`w-full h-full object-cover transition-all duration-500 group-hover:scale-105 ${
            isLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
    </motion.div>
  );
};

export default ImageGallery;

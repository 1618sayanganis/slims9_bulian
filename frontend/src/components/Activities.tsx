import { motion } from "framer-motion";
import { useArticles } from "@/hooks/useArticles";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import programDiscussion from "@/assets/program-discussion.jpg";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from "@/components/ui/carousel";
import { useState, useEffect } from "react";

const Activities = () => {
  const { data: articles, isLoading } = useArticles(7);
  const [api, setApi] = useState<CarouselApi>();
  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  useEffect(() => {
    if (!api) return;

    const updateScrollState = () => {
      setCanScrollPrev(api.canScrollPrev());
      setCanScrollNext(api.canScrollNext());
    };

    updateScrollState();
    api.on("select", updateScrollState);
    api.on("reInit", updateScrollState);

    return () => {
      api.off("select", updateScrollState);
      api.off("reInit", updateScrollState);
    };
  }, [api]);

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "";
    return format(new Date(dateString), "d MMMM yyyy", { locale: id });
  };

  return (
    <section id="activities" className="py-24 px-6 bg-background">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-12"
        >
          <span className="section-label">Latest Activity</span>
          <div className="flex items-end justify-between mt-4">
            <h2 className="section-title">Ruang Aktif & Kreatif</h2>
            <div className="flex items-center gap-4">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                  onClick={() => api?.scrollPrev()}
                  disabled={!canScrollPrev}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="rounded-full"
                  onClick={() => api?.scrollNext()}
                  disabled={!canScrollNext}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
              <Link 
                to="/artikel" 
                className="text-sm text-primary hover:underline underline-offset-4 transition-all hidden sm:block"
              >
                Lihat Semua Aktivitas →
              </Link>
            </div>
          </div>
        </motion.div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="group">
                <Skeleton className="aspect-video rounded-lg mb-4" />
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-6 w-full mb-2" />
                <Skeleton className="h-4 w-32" />
              </div>
            ))}
          </div>
        ) : articles && articles.length > 0 ? (
          <Carousel
            setApi={setApi}
            opts={{
              align: "start",
              loop: false,
            }}
            className="w-full"
          >
            <CarouselContent className="-ml-4">
              {articles.map((article, index) => (
                <CarouselItem key={article.id} className="pl-4 basis-full md:basis-1/2 lg:basis-1/3">
                  <motion.article
                    initial={{ opacity: 0, y: 50 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-50px" }}
                    transition={{ duration: 0.6, delay: index * 0.1 }}
                    className="group cursor-pointer"
                  >
                    <Link to={`/artikel/${article.slug}`}>
                      <div className="relative overflow-hidden rounded-lg aspect-video mb-4">
                        <motion.img
                          src={article.featured_image || programDiscussion}
                          alt={article.title}
                          className="w-full h-full object-cover"
                          whileHover={{ scale: 1.1 }}
                          transition={{ duration: 0.6 }}
                        />
                      </div>
                      <span className="text-xs text-primary font-medium uppercase tracking-wider">
                        {article.category || "Ruang Literasi"}
                      </span>
                      <h3 
                        className="text-lg font-semibold mt-2 text-foreground group-hover:text-primary transition-colors duration-300 line-clamp-2"
                        dangerouslySetInnerHTML={{ __html: article.title }}
                      />
                      <p className="text-sm text-muted-foreground mt-2">
                        {formatDate(article.published_at)}
                      </p>
                    </Link>
                  </motion.article>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            <p>Belum ada artikel. Silakan sinkronkan dari WordPress.</p>
          </div>
        )}
      </div>
    </section>
  );
};

export default Activities;

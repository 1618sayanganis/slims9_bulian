import { motion } from "framer-motion";
import { useArticles, useSyncArticles } from "@/hooks/useArticles";
import { format } from "date-fns";
import { id } from "date-fns/locale";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import programDiscussion from "@/assets/program-discussion.jpg";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAuth } from "@/contexts/AuthContext";

const ArticlesPage = () => {
  const { data: articles, isLoading } = useArticles();
  const { mutate: syncArticles, isPending: isSyncing } = useSyncArticles();
  const { isAdmin } = useAuth();

  const formatDate = (dateString: string | null) => {
    if (!dateString) return "";
    return format(new Date(dateString), "d MMMM yyyy", { locale: id });
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-6 bg-primary overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <span className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[20vw] font-bold text-white whitespace-nowrap">
            ARTIKEL
          </span>
        </div>
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="text-white/70 text-sm uppercase tracking-wider">Blog & Berita</span>
            <h1 className="text-4xl md:text-5xl font-bold text-white mt-4">
              Ruang Aktif & Kreatif
            </h1>
            <p className="text-white/80 mt-4 max-w-2xl">
              Kumpulan artikel, berita, dan kegiatan dari Ruang Literasi Kaliurang
            </p>
          </motion.div>
        </div>
      </section>

      {/* Articles Grid */}
      <section className="py-16 px-6">
        <div className="max-w-7xl mx-auto">
          {/* Admin Sync Button */}
          {isAdmin && (
            <div className="mb-8 flex justify-end">
              <Button 
                onClick={() => syncArticles()} 
                disabled={isSyncing}
                variant="outline"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                {isSyncing ? "Menyinkronkan..." : "Sinkronkan dari WordPress"}
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {isLoading ? (
              Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="group">
                  <Skeleton className="aspect-video rounded-lg mb-4" />
                  <Skeleton className="h-4 w-24 mb-2" />
                  <Skeleton className="h-6 w-full mb-2" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-32" />
                </div>
              ))
            ) : articles && articles.length > 0 ? (
              articles.map((article, index) => (
                <motion.article
                  key={article.id}
                  initial={{ opacity: 0, y: 50 }}
                  animate={{ opacity: 1, y: 0 }}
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
                    <p 
                      className="text-sm text-muted-foreground mt-2 line-clamp-2"
                      dangerouslySetInnerHTML={{ __html: article.excerpt || "" }}
                    />
                    <p className="text-sm text-muted-foreground mt-2">
                      {formatDate(article.published_at)}
                    </p>
                  </Link>
                </motion.article>
              ))
            ) : (
              <div className="col-span-3 text-center py-12 text-muted-foreground">
                <p>Belum ada artikel.</p>
                {isAdmin && (
                  <Button 
                    onClick={() => syncArticles()} 
                    disabled={isSyncing}
                    className="mt-4"
                  >
                    <RefreshCw className={`w-4 h-4 mr-2 ${isSyncing ? 'animate-spin' : ''}`} />
                    Sinkronkan dari WordPress
                  </Button>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ArticlesPage;

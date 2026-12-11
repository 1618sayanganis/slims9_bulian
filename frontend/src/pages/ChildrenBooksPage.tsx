import { useState, useMemo, useEffect } from "react";
import { motion } from "framer-motion";
import { Search, BookOpen, Star, Sparkles, Heart, ChevronLeft, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useAllBooks, Book } from "@/hooks/useBooks";

// Fun emoji icons for categories
const categoryEmojis: Record<string, string> = {
  "Interactive Book": "🎨",
  "Baby": "👶",
  "Agama": "🕌",
  "Fiksi": "📖",
  "Non Fiksi": "🔬",
  "Komik": "💬",
  "Dongeng": "🧚",
  "Ensiklopedi": "📚",
  "Majalah": "📰",
  "Pop Up Book": "🎪",
  "Activity Book": "✂️",
  "Education Book": "🎓",
  "Baby Book": "🍼",
  "Display Book": "🖼️",
};

const funColors = [
  "from-pink-400 to-rose-300",
  "from-sky-400 to-cyan-300",
  "from-amber-400 to-yellow-300",
  "from-emerald-400 to-green-300",
  "from-violet-400 to-purple-300",
  "from-orange-400 to-amber-300",
  "from-teal-400 to-cyan-300",
  "from-fuchsia-400 to-pink-300",
];

const ITEMS_PER_PAGE = 16;

const ChildrenBooksPage = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  // Fetch all books that start with "Anak -"
  const { data: allBooks = [], isLoading } = useAllBooks(debouncedSearch);

  const childrenBooks = useMemo(() => {
    return allBooks.filter((b) => b.category?.startsWith("Anak"));
  }, [allBooks]);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedSearch(searchQuery);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(t);
  }, [searchQuery]);

  // Extract unique sub-categories
  const categories = useMemo(() => {
    const cats = new Set<string>();
    childrenBooks.forEach((b) => {
      const sub = b.category?.replace("Anak - ", "") || "Umum";
      cats.add(sub);
    });
    return Array.from(cats).sort();
  }, [childrenBooks]);

  const filteredBooks = useMemo(() => {
    let result = childrenBooks;
    if (selectedCategory !== "all") {
      result = result.filter((b) => b.category?.includes(selectedCategory));
    }
    return result;
  }, [childrenBooks, selectedCategory]);

  const totalPages = Math.ceil(filteredBooks.length / ITEMS_PER_PAGE);
  const paginatedBooks = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredBooks.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredBooks, currentPage]);

  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-50 via-pink-50 to-amber-50 dark:from-background dark:via-background dark:to-background">
      <Header />

      {/* Hero Section - Colorful & Fun */}
      <section className="relative pt-28 pb-16 overflow-hidden">
        {/* Floating decorations */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {["⭐", "📚", "🌈", "🦋", "🎨", "🚀", "🌻", "🐻", "🎵", "🍎"].map((emoji, i) => (
            <motion.div
              key={i}
              className="absolute text-3xl md:text-5xl opacity-20 dark:opacity-10"
              style={{
                left: `${(i * 10 + 5) % 95}%`,
                top: `${(i * 15 + 10) % 80}%`,
              }}
              animate={{
                y: [0, -20, 0],
                rotate: [0, 10, -10, 0],
              }}
              transition={{
                duration: 4 + i * 0.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: i * 0.3,
              }}
            >
              {emoji}
            </motion.div>
          ))}
        </div>

        <div className="max-w-6xl mx-auto px-6 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <motion.div
              className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-violet-500 text-white px-6 py-2 rounded-full text-sm font-bold mb-6 shadow-lg"
              whileHover={{ scale: 1.05 }}
            >
              <Sparkles size={18} />
              Ruang Baca Anak
              <Sparkles size={18} />
            </motion.div>

            <h1 className="text-4xl md:text-6xl font-extrabold mb-4">
              <span className="bg-gradient-to-r from-pink-500 via-purple-500 to-sky-500 bg-clip-text text-transparent">
                Koleksi Buku Anak
              </span>
              <br />
              <span className="text-2xl md:text-4xl text-foreground/70 font-medium">
                Ruang Literasi Kaliurang 📚
              </span>
            </h1>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Temukan ribuan buku seru untuk si kecil! Dari buku cerita, buku interaktif, 
              hingga buku edukasi yang menyenangkan 🎉
            </p>

            {/* Search */}
            <div className="relative max-w-xl mx-auto">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-pink-400" size={22} />
              <Input
                placeholder="🔍 Cari buku anak favorit..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-6 text-lg rounded-full border-2 border-pink-200 dark:border-pink-800 focus:border-pink-400 bg-white/80 dark:bg-background/80 backdrop-blur-sm shadow-lg"
              />
            </div>

            {/* Stats */}
            <div className="flex flex-wrap justify-center gap-4 mt-8">
              {[
                { icon: <BookOpen size={20} />, label: "Total Buku", value: childrenBooks.length, color: "bg-pink-100 text-pink-600 dark:bg-pink-900/30 dark:text-pink-400" },
                { icon: <Star size={20} />, label: "Kategori", value: categories.length, color: "bg-amber-100 text-amber-600 dark:bg-amber-900/30 dark:text-amber-400" },
                { icon: <Heart size={20} />, label: "Siap Dibaca", value: childrenBooks.filter(b => b.stock > 0).length, color: "bg-emerald-100 text-emerald-600 dark:bg-emerald-900/30 dark:text-emerald-400" },
              ].map((stat, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 + i * 0.1 }}
                  className={`flex items-center gap-2 px-5 py-3 rounded-2xl font-semibold ${stat.color}`}
                >
                  {stat.icon}
                  <span className="text-xl font-bold">{stat.value}</span>
                  <span className="text-sm opacity-80">{stat.label}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Category Filters */}
      <section className="max-w-6xl mx-auto px-6 pb-6">
        <div className="flex flex-wrap gap-2 justify-center">
          <Button
            variant={selectedCategory === "all" ? "default" : "outline"}
            onClick={() => handleCategoryChange("all")}
            className={`rounded-full ${selectedCategory === "all" ? "bg-gradient-to-r from-pink-500 to-violet-500 text-white border-0" : "border-2 border-pink-200 dark:border-pink-800"}`}
          >
            🌟 Semua
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={selectedCategory === cat ? "default" : "outline"}
              onClick={() => handleCategoryChange(cat)}
              className={`rounded-full ${selectedCategory === cat ? "bg-gradient-to-r from-pink-500 to-violet-500 text-white border-0" : "border-2 border-pink-200 dark:border-pink-800"}`}
            >
              {categoryEmojis[cat] || "📗"} {cat}
            </Button>
          ))}
        </div>
      </section>

      {/* Books Grid */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="text-sm text-muted-foreground mb-4 text-center">
          Menampilkan {paginatedBooks.length} dari {filteredBooks.length} buku
          {selectedCategory !== "all" && ` dalam kategori "${selectedCategory}"`}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <Card key={i} className="animate-pulse rounded-2xl overflow-hidden">
                <div className="h-32 bg-gradient-to-br from-pink-200 to-purple-200 dark:from-pink-900/30 dark:to-purple-900/30" />
                <CardContent className="p-4">
                  <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </CardContent>
              </Card>
            ))}
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="text-center py-16">
            <motion.div
              animate={{ rotate: [0, 10, -10, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="text-6xl mb-4"
            >
              📚
            </motion.div>
            <h3 className="text-xl font-bold text-foreground mb-2">Buku tidak ditemukan</h3>
            <p className="text-muted-foreground">Coba kata kunci lain ya! 😊</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {paginatedBooks.map((book, index) => (
                <ChildBookCard key={book.id} book={book} index={index} />
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  className="rounded-full border-2 border-pink-200 dark:border-pink-800"
                >
                  <ChevronLeft size={16} />
                </Button>
                <span className="px-4 py-2 text-sm font-semibold text-muted-foreground">
                  {currentPage} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  className="rounded-full border-2 border-pink-200 dark:border-pink-800"
                >
                  <ChevronRight size={16} />
                </Button>
              </div>
            )}
          </>
        )}
      </section>

      <Footer />
    </div>
  );
};

// Fun colorful book card for children
const ChildBookCard = ({ book, index }: { book: Book; index: number }) => {
  const colorIndex = index % funColors.length;
  const subCategory = book.category?.replace("Anak - ", "") || "Umum";
  const emoji = categoryEmojis[subCategory] || "📗";

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ delay: index * 0.03 }}
      whileHover={{ y: -5, scale: 1.02 }}
    >
      <Link to={`/perpustakaan/buku/${book.id}`}>
        <Card className="h-full rounded-2xl overflow-hidden border-2 border-transparent hover:border-pink-300 dark:hover:border-pink-700 transition-all shadow-md hover:shadow-xl group cursor-pointer">
          <div className={`relative h-28 md:h-32 bg-gradient-to-br ${funColors[colorIndex]} flex items-center justify-center`}>
            {book.cover_url ? (
              <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
            ) : (
              <motion.span
                className="text-5xl md:text-6xl"
                whileHover={{ rotate: [0, -10, 10, 0], scale: 1.2 }}
                transition={{ duration: 0.5 }}
              >
                {emoji}
              </motion.span>
            )}
            <Badge className="absolute top-2 right-2 bg-slate-900/90 text-white dark:bg-slate-800/90 dark:text-slate-100 text-[10px] font-bold rounded-full px-2.5 py-0.5 shadow-sm border border-slate-700/50">
              {subCategory}
            </Badge>
          </div>
          <CardContent className="p-3 md:p-4">
            <h3 className="font-bold text-sm md:text-base text-foreground line-clamp-2 mb-1 group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">
              {book.title}
            </h3>
            {book.author && book.author !== "Unknown" && (
              <p className="text-xs text-muted-foreground line-clamp-1">✏️ {book.author}</p>
            )}
            {book.publisher && (
              <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">🏢 {book.publisher}</p>
            )}
            {book.call_number && (
              <p className="text-xs text-muted-foreground mt-1">📍 Rak {book.call_number}</p>
            )}
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
};

export default ChildrenBooksPage;

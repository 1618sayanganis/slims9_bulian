import { useState, useMemo } from "react";
import { motion } from "framer-motion";
import { Book as BookIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Book, useBooks } from "@/hooks/useBooks";
import BookCard from "./BookCard";
import BookFilters from "./BookFilters";

interface BookCatalogProps {
  searchQuery: string;
}

const ITEMS_PER_PAGE = 20;

const BookCatalog = ({ searchQuery }: BookCatalogProps) => {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedAuthor, setSelectedAuthor] = useState<string>("all");
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState<string>("newest");

  // Fetch only the active page from server on-demand
  const { books, totalCount, isLoading } = useBooks({
    page: currentPage,
    pageSize: ITEMS_PER_PAGE,
    search: searchQuery,
    category: selectedCategory,
    author: selectedAuthor,
    year: selectedYear,
    sortBy: sortBy,
  });

  // Calculate total pages based on exact server count
  const totalPages = Math.max(1, Math.ceil(totalCount / ITEMS_PER_PAGE));

  // Reset page when filter changes
  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handleAuthorChange = (author: string) => {
    setSelectedAuthor(author);
    setCurrentPage(1);
  };

  const handleYearChange = (year: string) => {
    setSelectedYear(year);
    setCurrentPage(1);
  };

  const handleSortChange = (sort: string) => {
    setSortBy(sort);
    setCurrentPage(1);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <BookFilters
          selectedCategory={selectedCategory}
          selectedAuthor={selectedAuthor}
          selectedYear={selectedYear}
          sortBy={sortBy}
          onCategoryChange={handleCategoryChange}
          onAuthorChange={handleAuthorChange}
          onYearChange={handleYearChange}
          onSortChange={handleSortChange}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <div className="h-48 bg-muted" />
              <CardContent className="p-4">
                <div className="h-4 bg-muted rounded w-3/4 mb-2" />
                <div className="h-3 bg-muted rounded w-1/2" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <BookFilters
        books={books}
        selectedCategory={selectedCategory}
        selectedAuthor={selectedAuthor}
        selectedYear={selectedYear}
        sortBy={sortBy}
        onCategoryChange={handleCategoryChange}
        onAuthorChange={handleAuthorChange}
        onYearChange={handleYearChange}
        onSortChange={setSortBy}
      />

      {/* Results Info */}
      <div className="text-sm text-muted-foreground">
        Menampilkan {books.length} dari {totalCount.toLocaleString("id-ID")} buku
        {selectedCategory !== "all" && ` dalam kategori "${selectedCategory}"`}
        {selectedAuthor !== "all" && ` oleh "${selectedAuthor}"`}
        {selectedYear !== "all" && ` tahun ${selectedYear}`}
      </div>

      {/* Empty State for Filter */}
      {books.length === 0 ? (
        <div className="text-center py-24 bg-secondary/20 rounded-2xl border border-dashed border-border">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            <BookIcon className="mx-auto h-16 w-16 text-muted-foreground mb-6 opacity-20" />
            <h3 className="text-2xl font-bold text-foreground mb-3">
              Alamak! Buku Tidak Ditemukan
            </h3>
            <p className="text-muted-foreground max-w-md mx-auto mb-8">
              Kami tidak dapat menemukan buku yang sesuai dengan kriteria filter Anda. 
              Coba gunakan kategori lain atau reset pencarian Anda.
            </p>
            <Button
              size="lg"
              variant="default"
              className="rounded-full px-8 bg-primary hover:bg-primary/90"
              onClick={() => {
                handleCategoryChange("all");
                handleAuthorChange("all");
                handleYearChange("all");
              }}
            >
              Reset Semua Filter
            </Button>
          </motion.div>
        </div>
      ) : (
        <>
          {/* Books Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {books.map((book, index) => (
              <BookCard key={book.id} book={book} index={index} />
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-6">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={16} />
              </Button>

              <div className="flex items-center gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                  // Show first, last, current, and adjacent pages
                  const showPage =
                    page === 1 ||
                    page === totalPages ||
                    Math.abs(page - currentPage) <= 1;

                  if (!showPage) {
                    // Show ellipsis for gaps
                    if (page === 2 || page === totalPages - 1) {
                      return (
                        <span key={page} className="px-2 text-muted-foreground">
                          ...
                        </span>
                      );
                    }
                    return null;
                  }

                  return (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="icon"
                      onClick={() => setCurrentPage(page)}
                      className="w-10 h-10"
                    >
                      {page}
                    </Button>
                  );
                })}
              </div>

              <Button
                variant="outline"
                size="icon"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <ChevronRight size={16} />
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default BookCatalog;

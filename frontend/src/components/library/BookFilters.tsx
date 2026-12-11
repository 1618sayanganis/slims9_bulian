import { useMemo } from "react";
import { User, Calendar, BookOpen, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Book, useBookCategories } from "@/hooks/useBooks";
import { useAuthors } from "@/hooks/useAuthors";

interface BookFiltersProps {
  books?: Book[];
  selectedCategory: string;
  selectedAuthor: string;
  selectedYear: string;
  sortBy: string;
  onCategoryChange: (category: string) => void;
  onAuthorChange: (author: string) => void;
  onYearChange: (year: string) => void;
  onSortChange: (sort: string) => void;
}

const BookFilters = ({
  books = [],
  selectedCategory,
  selectedAuthor,
  selectedYear,
  sortBy,
  onCategoryChange,
  onAuthorChange,
  onYearChange,
  onSortChange,
}: BookFiltersProps) => {
  // Fetch category & year metadata directly via lightweight query
  const { data: categoryData, isLoading: isLoadingCategories } = useBookCategories();
  const { authors: authorsList, isLoading: isLoadingAuthors } = useAuthors();

  const totalBooksCount = categoryData?.totalBooks ?? books.length;
  const categories = categoryData?.allCategories ?? [];
  const topCategories = categoryData?.topCategories ?? [];
  const otherCategories = categoryData?.otherCategories ?? [];
  const categoryCounts = categoryData?.categoryCounts ?? {};
  const years = categoryData?.years ?? [];

  const isOtherCategorySelected =
    selectedCategory !== "all" && !topCategories.includes(selectedCategory);

  return (
    <div className="space-y-4">
      {/* Category Filter - Quick Pills & Dropdown */}
      <div className="flex flex-wrap items-center gap-2 min-h-[36px]">
        {isLoadingCategories ? (
          <div className="flex items-center gap-2 py-1 text-sm text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" />
            <span>Memuat kategori...</span>
          </div>
        ) : (
          <>
            <Button
              variant={selectedCategory === "all" ? "default" : "outline"}
              size="sm"
              onClick={() => onCategoryChange("all")}
              className="rounded-full shadow-xs"
            >
              Semua ({totalBooksCount.toLocaleString("id-ID")})
            </Button>

            {topCategories.map((category) => (
              <Button
                key={category}
                variant={selectedCategory === category ? "default" : "outline"}
                size="sm"
                onClick={() => onCategoryChange(category)}
                className="rounded-full shadow-xs"
              >
                {category} ({(categoryCounts[category] || 0).toLocaleString("id-ID")})
              </Button>
            ))}

            {/* Dropdown for other/all categories */}
            {otherCategories.length > 0 && (
              <div className="inline-block">
                <Select
                  value={isOtherCategorySelected ? selectedCategory : undefined}
                  onValueChange={(val) => onCategoryChange(val)}
                >
                  <SelectTrigger
                    className={`h-9 px-3 rounded-full text-xs sm:text-sm gap-1 border-dashed ${
                      isOtherCategorySelected
                        ? "bg-primary text-primary-foreground border-primary font-medium"
                        : "bg-background text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <BookOpen size={14} className="mr-1" />
                    <SelectValue
                      placeholder={
                        isOtherCategorySelected
                          ? `${selectedCategory} (${(categoryCounts[selectedCategory] || 0).toLocaleString("id-ID")})`
                          : "Kategori Lainnya..."
                      }
                    />
                  </SelectTrigger>
                  <SelectContent className="max-h-[300px]">
                    <SelectItem value="all">-- Semua Kategori --</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category} value={category}>
                        {category} ({(categoryCounts[category] || 0).toLocaleString("id-ID")})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </>
        )}
      </div>

      {/* Advanced Filters Row */}
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {/* Author Filter */}
        <Select value={selectedAuthor} onValueChange={onAuthorChange}>
          <SelectTrigger className="w-full sm:w-[200px]">
            <User size={16} className="mr-2 text-muted-foreground" />
            <SelectValue placeholder="Filter Penulis" />
          </SelectTrigger>
          <SelectContent className="max-h-[300px]">
            <SelectItem value="all">Semua Penulis</SelectItem>
            {authorsList.map((author) => (
              <SelectItem key={author.id} value={author.author_name}>
                {author.author_name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Year Filter */}
        <Select value={selectedYear} onValueChange={onYearChange}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <Calendar size={16} className="mr-2 text-muted-foreground" />
            <SelectValue placeholder="Filter Tahun" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Semua Tahun</SelectItem>
            {years.map((year) => (
              <SelectItem key={year} value={year.toString()}>
                {year}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Sort */}
        <Select value={sortBy} onValueChange={onSortChange}>
          <SelectTrigger className="w-full sm:w-[180px]">
            <SelectValue placeholder="Urutkan" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="title">Judul (A-Z)</SelectItem>
            <SelectItem value="author">Penulis (A-Z)</SelectItem>
            <SelectItem value="year">Tahun Terbit</SelectItem>
            <SelectItem value="newest">Terbaru Ditambahkan</SelectItem>
          </SelectContent>
        </Select>

        {/* Clear Filters */}
        {(selectedCategory !== "all" || selectedAuthor !== "all" || selectedYear !== "all") && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              onCategoryChange("all");
              onAuthorChange("all");
              onYearChange("all");
            }}
            className="text-muted-foreground"
          >
            Reset Filter
          </Button>
        )}
      </div>
    </div>
  );
};

export default BookFilters;

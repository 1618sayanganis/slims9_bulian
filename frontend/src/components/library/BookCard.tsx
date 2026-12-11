import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Book as BookIcon, User, Calendar, Building, Hash } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Book } from "@/hooks/useBooks";

interface BookCardProps {
  book: Book;
  index: number;
}

const BookCard = ({ book, index }: BookCardProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
    >
      <Link to={`/perpustakaan/buku/${book.id}`}>
        <Card className="h-full hover:shadow-lg transition-shadow duration-300 overflow-hidden group cursor-pointer">
          {/* Book Cover */}
          <div className="relative h-48 bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center overflow-hidden">
            {book.cover_url ? (
              <img
                src={book.cover_url}
                alt={book.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            ) : (
              <div className="flex flex-col items-center justify-center gap-1">
                <BookIcon className="h-12 w-12 text-foreground/40" />
                <span className="text-lg font-bold text-foreground/50 tracking-wider">RLK</span>
              </div>
            )}
            <Badge className="absolute top-2 right-2 bg-slate-900/90 text-white dark:bg-slate-800/90 dark:text-slate-100 border border-slate-700/50 shadow-sm backdrop-blur-xs font-medium">
              {book.category}
            </Badge>
          </div>

          <CardContent className="p-4 space-y-3">
            <div>
              <h3 className="font-semibold text-foreground line-clamp-2 group-hover:text-primary transition-colors">
                {book.title}
              </h3>
              <p className="text-sm text-muted-foreground flex items-center gap-1 mt-1">
                <User size={14} />
                {book.author}
              </p>
            </div>

            {book.synopsis && (
              <p className="text-sm text-muted-foreground line-clamp-2">
                {book.synopsis}
              </p>
            )}

            <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
              <span className="flex items-center gap-1">
                <Hash size={12} />
                {book.call_number || "-"}
              </span>
              {book.publisher && (
                <span className="flex items-center gap-1">
                  <Building size={12} />
                  {book.publisher}
                </span>
              )}
              {book.year_published && (
                <span className="flex items-center gap-1">
                  <Calendar size={12} />
                  {book.year_published}
                </span>
              )}
            </div>

            <div className="flex items-center justify-between pt-2 border-t">
              <Badge variant={book.stock > 0 ? "default" : "secondary"}>
                {book.stock > 0 ? `${book.stock} tersedia` : "Tidak tersedia"}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
};

export default BookCard;

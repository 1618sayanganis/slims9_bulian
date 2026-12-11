import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Search, Book, Clock, MapPin, Phone, Mail, Gift, Users, BarChart3 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BookCatalog from "@/components/library/BookCatalog";
import BookDonationFormComponent from "@/components/library/BookDonationForm";
import LibraryInfo from "@/components/library/LibraryInfo";
import MemberSection from "@/components/library/MemberSection";
import LibraryStats from "@/components/library/LibraryStats";

const LibraryPage = () => {
  const [searchParams] = useSearchParams();
  const defaultTab = searchParams.get("tab") || "catalog";
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Debounce search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Section */}
      <section className="relative pt-24 pb-16 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 to-background" />
        <div className="relative max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-5xl md:text-7xl font-bold text-foreground mb-4">
              Perpustakaan
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Jelajahi koleksi buku kami atau donasikan buku Anda untuk berbagi ilmu dengan komunitas
            </p>
          </motion.div>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mt-8 max-w-xl mx-auto"
          >
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" size={20} />
              <Input
                type="text"
                placeholder="Cari judul, penulis, atau kategori..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 py-6 text-lg"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Main Content with Tabs */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-6">
          <Tabs defaultValue={defaultTab} className="w-full">
            <TabsList className="grid w-full max-w-2xl mx-auto grid-cols-5 mb-8">
              <TabsTrigger value="catalog" className="flex items-center gap-2">
                <Book size={16} />
                <span className="hidden sm:inline">Katalog</span>
              </TabsTrigger>
              <TabsTrigger value="member" className="flex items-center gap-2">
                <Users size={16} />
                <span className="hidden sm:inline">Anggota</span>
              </TabsTrigger>
              <TabsTrigger value="stats" className="flex items-center gap-2">
                <BarChart3 size={16} />
                <span className="hidden sm:inline">Statistik</span>
              </TabsTrigger>
              <TabsTrigger value="donate" className="flex items-center gap-2">
                <Gift size={16} />
                <span className="hidden sm:inline">Donasi</span>
              </TabsTrigger>
              <TabsTrigger value="info" className="flex items-center gap-2">
                <MapPin size={16} />
                <span className="hidden sm:inline">Info</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="catalog">
              <BookCatalog searchQuery={debouncedSearch} />
            </TabsContent>

            <TabsContent value="member">
              <MemberSection />
            </TabsContent>

            <TabsContent value="stats">
              <LibraryStats />
            </TabsContent>

            <TabsContent value="donate">
              <BookDonationFormComponent />
            </TabsContent>

            <TabsContent value="info">
              <LibraryInfo />
            </TabsContent>
          </Tabs>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default LibraryPage;

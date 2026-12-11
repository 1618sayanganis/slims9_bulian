import { useState } from "react";
import { motion } from "framer-motion";
import { Users, CreditCard, Search, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MemberRegistrationForm from "./MemberRegistrationForm";
import DigitalMemberCard from "./DigitalMemberCard";
import { useMemberByEmail, Member } from "@/hooks/useMembers";
import { useAuth } from "@/contexts/AuthContext";

const MemberSection = () => {
  const { user } = useAuth();
  const [searchEmail, setSearchEmail] = useState("");
  const [searchedEmail, setSearchedEmail] = useState("");
  const [showCard, setShowCard] = useState<Member | null>(null);
  
  // Auto-check if logged-in user is a member
  const { data: loggedInMember, isLoading: isLoadingLoggedIn } = useMemberByEmail(user?.email);
  
  // Search by email
  const { data: searchedMember, isLoading: isSearching, refetch } = useMemberByEmail(searchedEmail);

  const handleSearch = () => {
    if (searchEmail.trim()) {
      setSearchedEmail(searchEmail.trim());
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  // If user is logged in and is a member, show their card directly
  if (user && loggedInMember) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-6"
      >
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-foreground mb-2">Kartu Anggota Anda</h2>
          <p className="text-muted-foreground">Kartu digital keanggotaan perpustakaan</p>
        </div>
        <DigitalMemberCard member={loggedInMember} />
      </motion.div>
    );
  }

  return (
    <div className="space-y-8">
      <Tabs defaultValue="register" className="w-full">
        <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
          <TabsTrigger value="register" className="flex items-center gap-2">
            <Users size={16} />
            Daftar Anggota
          </TabsTrigger>
          <TabsTrigger value="card" className="flex items-center gap-2">
            <CreditCard size={16} />
            Kartu Digital
          </TabsTrigger>
        </TabsList>

        <TabsContent value="register">
          <div className="max-w-lg mx-auto">
            <MemberRegistrationForm 
              onSuccess={(member) => setShowCard(member)} 
            />
          </div>
        </TabsContent>

        <TabsContent value="card">
          {showCard ? (
            <div className="space-y-6">
              <DigitalMemberCard member={showCard} />
              <div className="text-center">
                <Button variant="outline" onClick={() => setShowCard(null)}>
                  Cari Kartu Lain
                </Button>
              </div>
            </div>
          ) : (
            <div className="max-w-lg mx-auto space-y-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Search className="w-5 h-5 text-primary" />
                    Cari Kartu Anggota
                  </CardTitle>
                  <CardDescription>
                    Masukkan email yang terdaftar untuk melihat kartu digital Anda
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-3">
                    <Input
                      type="email"
                      placeholder="email@contoh.com"
                      value={searchEmail}
                      onChange={(e) => setSearchEmail(e.target.value)}
                      onKeyDown={handleKeyPress}
                      className="flex-1"
                    />
                    <Button onClick={handleSearch} disabled={isSearching || !searchEmail.trim()}>
                      {isSearching ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        "Cari"
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {searchedEmail && !isSearching && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                >
                  {searchedMember ? (
                    <DigitalMemberCard member={searchedMember} />
                  ) : (
                    <Card className="bg-card border-border">
                      <CardContent className="py-8 text-center">
                        <p className="text-muted-foreground">
                          Email tidak ditemukan. Silakan daftar sebagai anggota baru.
                        </p>
                      </CardContent>
                    </Card>
                  )}
                </motion.div>
              )}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default MemberSection;

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import { lazy, Suspense } from "react";
import { Loader2 } from "lucide-react";

// Eager load critical pages
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import ProtectedRoute from "@/components/ProtectedRoute";

// Lazy load other pages for code splitting
const FacilitiesPage = lazy(() => import("./pages/FacilitiesPage"));
const FacilityDetail = lazy(() => import("./pages/FacilityDetail"));
const ProgramsPage = lazy(() => import("./pages/ProgramsPage"));
const ProgramDetail = lazy(() => import("./pages/ProgramDetail"));
const LibraryPage = lazy(() => import("./pages/LibraryPage"));
const BookDetail = lazy(() => import("./pages/BookDetail"));
const MemberRewardsPage = lazy(() => import("./pages/MemberRewardsPage"));
const ArticlesPage = lazy(() => import("./pages/ArticlesPage"));
const ArticleDetail = lazy(() => import("./pages/ArticleDetail"));
const VolunteerPage = lazy(() => import("./pages/VolunteerPage"));
const MemberDashboardPage = lazy(() => import("./pages/MemberDashboardPage"));
const BookDonationPage = lazy(() => import("./pages/BookDonationPage"));
const ChildrenBooksPage = lazy(() => import("./pages/ChildrenBooksPage"));
const NotFound = lazy(() => import("./pages/NotFound"));
const VisitorAttendancePage = lazy(() => import("./pages/VisitorAttendancePage"));
const AdminVisitorStats = lazy(() => import("./pages/admin/AdminVisitorStats"));
const AdminBookReadCounter = lazy(() => import("./pages/admin/AdminBookReadCounter"));

// Lazy load admin pages (rarely accessed)
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const AdminFacilities = lazy(() => import("./pages/admin/AdminFacilities"));
const AdminPrograms = lazy(() => import("./pages/admin/AdminPrograms"));
const AdminBooks = lazy(() => import("./pages/admin/AdminBooks"));
const AdminAuthors = lazy(() => import("./pages/admin/masters/AdminAuthors"));
const AdminPublishers = lazy(() => import("./pages/admin/masters/AdminPublishers"));
const AdminSubjects = lazy(() => import("./pages/admin/masters/AdminSubjects"));
const AdminCirculation = lazy(() => import("./pages/admin/circulation/AdminCirculation"));
const AdminLoans = lazy(() => import("./pages/admin/circulation/AdminLoans"));
const AdminReturns = lazy(() => import("./pages/admin/circulation/AdminReturns"));
const AdminBookDonations = lazy(() => import("./pages/admin/AdminBookDonations"));
const AdminMembers = lazy(() => import("./pages/admin/AdminMembers"));
const AdminMemberImport = lazy(() => import("./pages/admin/AdminMemberImport"));
const AdminBookImport = lazy(() => import("./pages/admin/AdminBookImport"));
const AdminRoles = lazy(() => import("./pages/admin/AdminRoles"));
const AdminBookings = lazy(() => import("./pages/admin/AdminBookings"));
const AdminRewards = lazy(() => import("./pages/admin/AdminRewards"));
const AdminArticles = lazy(() => import("./pages/admin/AdminArticles"));
const AdminEvents = lazy(() => import("./pages/admin/AdminEvents"));
const AdminVolunteers = lazy(() => import("./pages/admin/AdminMembers")); // Redirect to merged page
const AdminSettings = lazy(() => import("./pages/admin/AdminSettings"));
const AdminFeedback = lazy(() => import("./pages/admin/AdminFeedback"));
const EventsPage = lazy(() => import("./pages/EventsPage"));
const EventDetail = lazy(() => import("./pages/EventDetail"));

// Loading fallback component
const PageLoader = () => (
  <div className="min-h-screen bg-background flex items-center justify-center">
    <Loader2 className="h-8 w-8 animate-spin text-accent" />
  </div>
);

// Configure QueryClient with optimized caching
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes - data considered fresh
      gcTime: 1000 * 60 * 30, // 30 minutes - garbage collection time (formerly cacheTime)
      refetchOnWindowFocus: false, // Don't refetch on window focus
      retry: 1, // Only retry once on failure
    },
  },
});

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/login" element={<Auth />} />
              <Route path="/fasilitas" element={<FacilitiesPage />} />
              <Route path="/fasilitas/:slug" element={<FacilityDetail />} />
              <Route path="/program" element={<ProgramsPage />} />
              <Route path="/program/:slug" element={<ProgramDetail />} />
              <Route path="/perpustakaan" element={<LibraryPage />} />
              <Route path="/perpustakaan/buku/:id" element={<BookDetail />} />
              <Route path="/perpustakaan/rewards/:memberId" element={<MemberRewardsPage />} />
              <Route path="/artikel" element={<ArticlesPage />} />
              <Route path="/artikel/:slug" element={<ArticleDetail />} />
              <Route path="/volunteer" element={<VolunteerPage />} />
              <Route path="/dashboard-anggota" element={<MemberDashboardPage />} />
              <Route path="/donasi-buku" element={<BookDonationPage />} />
              <Route path="/buku-anak" element={<ChildrenBooksPage />} />
              <Route path="/event" element={<EventsPage />} />
              <Route path="/event/:slug" element={<EventDetail />} />
              <Route path="/presensi" element={<VisitorAttendancePage />} />
              <Route path="/buku-tamu" element={<VisitorAttendancePage />} />
              <Route path="/daftar-anggota" element={<LibraryPage />} />
              <Route path="/admin" element={
                <ProtectedRoute requireAdmin>
                  <AdminDashboard />
                </ProtectedRoute>
              } />
              <Route path="/admin/fasilitas" element={
                <ProtectedRoute requireAdmin>
                  <AdminFacilities />
                </ProtectedRoute>
              } />
              <Route path="/admin/program" element={
                <ProtectedRoute requireAdmin>
                  <AdminPrograms />
                </ProtectedRoute>
              } />
              <Route path="/admin/buku" element={
                <ProtectedRoute requireAdmin>
                  <AdminBooks />
                </ProtectedRoute>
              } />
              <Route path="/admin/buku/import" element={
                <ProtectedRoute requireAdmin>
                  <AdminBookImport />
                </ProtectedRoute>
              } />
              <Route path="/admin/penulis" element={
                <ProtectedRoute requireAdmin>
                  <AdminAuthors />
                </ProtectedRoute>
              } />
              <Route path="/admin/penerbit" element={
                <ProtectedRoute requireAdmin>
                  <AdminPublishers />
                </ProtectedRoute>
              } />
              <Route path="/admin/subyek" element={
                <ProtectedRoute requireAdmin>
                  <AdminSubjects />
                </ProtectedRoute>
              } />
              <Route path="/admin/sirkulasi" element={
                <ProtectedRoute requireAdmin>
                  <AdminCirculation />
                </ProtectedRoute>
              } />
              <Route path="/admin/sirkulasi/peminjaman" element={
                <ProtectedRoute requireAdmin>
                  <AdminLoans />
                </ProtectedRoute>
              } />
              <Route path="/admin/sirkulasi/pengembalian" element={
                <ProtectedRoute requireAdmin>
                  <AdminReturns />
                </ProtectedRoute>
              } />
              <Route path="/admin/donasi-buku" element={
                <ProtectedRoute requireAdmin>
                  <AdminBookDonations />
                </ProtectedRoute>
              } />
              <Route path="/admin/anggota" element={
                <ProtectedRoute requireAdmin>
                  <AdminMembers />
                </ProtectedRoute>
              } />
              <Route path="/admin/anggota/import" element={
                <ProtectedRoute requireAdmin>
                  <AdminMemberImport />
                </ProtectedRoute>
              } />
              <Route path="/admin/roles" element={
                <ProtectedRoute requireAdmin>
                  <AdminRoles />
                </ProtectedRoute>
              } />
              <Route path="/admin/booking" element={
                <ProtectedRoute requireAdmin>
                  <AdminBookings />
                </ProtectedRoute>
              } />
              <Route path="/admin/rewards" element={
                <ProtectedRoute requireAdmin>
                  <AdminRewards />
                </ProtectedRoute>
              } />
              <Route path="/admin/artikel" element={
                <ProtectedRoute requireAdmin>
                  <AdminArticles />
                </ProtectedRoute>
              } />
              <Route path="/admin/event" element={
                <ProtectedRoute requireAdmin>
                  <AdminEvents />
                </ProtectedRoute>
              } />
              <Route path="/admin/volunteer" element={
                <ProtectedRoute requireAdmin>
                  <AdminVolunteers />
                </ProtectedRoute>
              } />
              <Route path="/admin/feedback" element={
                <ProtectedRoute requireAdmin>
                  <AdminFeedback />
                </ProtectedRoute>
              } />
              <Route path="/admin/pengaturan" element={
                <ProtectedRoute requireAdmin>
                  <AdminSettings />
                </ProtectedRoute>
              } />
              <Route path="/admin/presensi" element={
                <ProtectedRoute requireAdmin>
                  <AdminVisitorStats />
                </ProtectedRoute>
              } />
              <Route path="/admin/baca-ditempat" element={
                <ProtectedRoute requireAdmin>
                  <AdminBookReadCounter />
                </ProtectedRoute>
              } />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </TooltipProvider>
    </AuthProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;
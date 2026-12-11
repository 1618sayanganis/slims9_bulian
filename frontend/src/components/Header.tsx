import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Settings, ChevronDown } from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import logo from "@/assets/logo.png";

const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [isPerpustakaanOpen, setIsPerpustakaanOpen] = useState(false);
  const { user, isAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const isHomePage = location.pathname === "/";

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Prevent scroll when menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMenuOpen]);

  // Handle scroll for transparent header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { label: "Beranda", href: "/", hash: "" },
    { label: "Fasilitas", href: "/", hash: "facilities" },
    { label: "Program", href: "/", hash: "programs" },
    { label: "Aktivitas", href: "/", hash: "activities" },
    { label: "Event", href: "/event", isLink: true },
    { label: "Anggota", href: "/dashboard-anggota", isLink: true },
    {
      label: "Perpustakaan",
      hasDropdown: true,
      submenu: [
        { label: "Katalog Buku", href: "/perpustakaan", isLink: true },
        { label: "Koleksi Buku Anak", href: "/buku-anak", isLink: true },
        { label: "Donasi Buku", href: "/donasi-buku", isLink: true },
      ]
    },
  ];

  const handleNavClick = (item: typeof navItems[0]) => {
    if (item.isLink) return; // Let Link handle it

    if (isHomePage && item.hash) {
      // On home page, scroll to section
      const element = document.getElementById(item.hash);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
      }
    } else if (item.hash) {
      // On other pages, navigate to home with hash
      navigate(`/#${item.hash}`);
    } else {
      // Navigate to home
      navigate("/");
    }
    setIsMenuOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 px-6 py-4 transition-all duration-300 ${isScrolled ? "bg-background/90 backdrop-blur-md" : "bg-transparent"
        }`}
    >
      <nav className="flex items-center justify-between max-w-7xl mx-auto">
        <Link to="/">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{
              x: [0, -3, 3, -3, 3, -2, 2, -1, 1, 0],
              transition: { duration: 1, ease: "easeInOut" }
            }}
            className="flex items-center"
          >
            <img src={logo} alt="Ruang Literasi Kaliurang" className="h-10 md:h-12" />
          </motion.div>
        </Link>

        {/* Desktop Navigation - Centered */}
        <div className="hidden md:flex items-center justify-center flex-1">
          <div className="flex items-center gap-5 lg:gap-7">
            {navItems.map((item, index) =>
              item.hasDropdown ? (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="relative"
                  onMouseEnter={() => setIsPerpustakaanOpen(true)}
                  onMouseLeave={() => setIsPerpustakaanOpen(false)}
                >
                  <button className="relative text-sm text-foreground/80 hover:text-foreground transition-colors duration-300 group flex items-center gap-1">
                    {item.label}
                    <ChevronDown
                      size={16}
                      className={`transition-transform duration-300 ${isPerpustakaanOpen ? 'rotate-180' : ''}`}
                    />
                    <span className="absolute left-0 -bottom-1 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
                  </button>

                  <AnimatePresence>
                    {isPerpustakaanOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 mt-2 w-48 bg-background/95 backdrop-blur-md rounded-lg shadow-lg border border-border overflow-hidden"
                      >
                        {item.submenu?.map((subItem, subIndex) => (
                          <Link
                            key={subItem.label}
                            to={subItem.href}
                            className="block px-4 py-3 text-sm text-foreground/80 hover:text-foreground hover:bg-primary/10 transition-colors duration-200"
                          >
                            {subItem.label}
                          </Link>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              ) : item.isLink ? (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <Link
                    to={item.href}
                    className="relative text-sm text-foreground/80 hover:text-foreground transition-colors duration-300 group"
                  >
                    {item.label}
                    <span className="absolute left-0 -bottom-1 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
                  </Link>
                </motion.div>
              ) : (
                <motion.button
                  key={item.label}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  onClick={() => handleNavClick(item)}
                  className="relative text-sm text-foreground/80 hover:text-foreground transition-colors duration-300 cursor-pointer group"
                >
                  {item.label}
                  <span className="absolute left-0 -bottom-1 w-0 h-0.5 bg-primary transition-all duration-300 group-hover:w-full" />
                </motion.button>
              )
            )}
          </div>
        </div>

        {/* Right side - Admin */}
        <div className="hidden md:flex items-center gap-4">
          <ThemeToggle />
          {user && isAdmin && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: navItems.length * 0.1 + 0.2 }}
            >
              <Link
                to="/admin"
                className="flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors duration-300 font-medium"
              >
                <Settings size={16} />
                Admin
              </Link>
            </motion.div>
          )}
        </div>

        {/* Mobile Menu Button - Only visible on mobile/tablet */}
        <motion.button
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="md:hidden flex items-center gap-2 text-sm text-foreground/80 hover:text-foreground transition-colors duration-300"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} className={!isScrolled && isHomePage ? "text-white" : ""} />}
        </motion.button>
      </nav>

      {/* Mobile Menu - Fullscreen */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 w-full h-screen bg-background z-40 md:hidden"
          >
            {/* Header in mobile menu */}
            <div className="flex items-center justify-between px-6 py-4">
              <Link to="/" onClick={() => setIsMenuOpen(false)}>
                <img src={logo} alt="Ruang Literasi Kaliurang" className="h-10" />
              </Link>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="text-foreground/80 hover:text-foreground transition-colors"
              >
                <X size={24} />
              </button>
            </div>

            {/* Menu Items */}
            <div className="flex flex-col items-center justify-center h-[calc(100vh-80px)] gap-8">
              {navItems.map((item, index) =>
                item.hasDropdown ? (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="flex flex-col items-center gap-4"
                  >
                    <div className="text-lg font-semibold text-foreground">
                      {item.label}
                    </div>
                    <div className="flex flex-col items-center gap-3">
                      {item.submenu?.map((subItem) => (
                        <Link
                          key={subItem.label}
                          to={subItem.href}
                          onClick={() => setIsMenuOpen(false)}
                          className="text-base text-foreground/70 hover:text-primary transition-colors duration-300"
                        >
                          {subItem.label}
                        </Link>
                      ))}
                    </div>
                  </motion.div>
                ) : item.isLink ? (
                  <motion.div
                    key={item.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                  >
                    <Link
                      to={item.href}
                      onClick={() => setIsMenuOpen(false)}
                      className="text-lg font-semibold text-foreground hover:text-primary transition-colors duration-300"
                    >
                      {item.label}
                    </Link>
                  </motion.div>
                ) : (
                  <motion.button
                    key={item.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleNavClick(item)}
                    className="text-lg font-semibold text-foreground hover:text-primary transition-colors duration-300 cursor-pointer"
                  >
                    {item.label}
                  </motion.button>
                )
              )}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: navItems.length * 0.05 }}
              >
                <ThemeToggle />
              </motion.div>
              {user && isAdmin && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: navItems.length * 0.05 }}
                >
                  <Link
                    to="/admin"
                    onClick={() => setIsMenuOpen(false)}
                    className="flex items-center gap-2 text-lg font-semibold text-primary hover:text-primary/80 transition-colors duration-300"
                  >
                    <Settings size={24} />
                    Admin
                  </Link>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;

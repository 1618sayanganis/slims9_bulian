import { motion } from "framer-motion";
import { Clock, MapPin, Phone, Mail, BookOpen, Users, Heart, AlertCircle } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

const LibraryInfo = () => {
  const operatingHours = [
    { day: "Senin - Jumat", hours: "09:00 - 17:00" },
    { day: "Sabtu", hours: "09:00 - 15:00" },
    { day: "Minggu", hours: "Tutup" },
  ];

  const rules = [
    "Menjaga ketenangan di area perpustakaan",
    "Tidak membawa makanan dan minuman ke dalam ruang baca",
    "Mengembalikan buku ke tempat semula setelah selesai membaca",
    "Menjaga kebersihan dan kerapian fasilitas",
    "Tidak merusak atau mencoret-coret buku",
    "Menggunakan HP dengan mode senyap",
  ];

  const services = [
    {
      icon: BookOpen,
      title: "Baca di Tempat",
      description: "Nikmati koleksi buku kami di ruang baca yang nyaman",
    },
    {
      icon: Users,
      title: "Ruang Diskusi",
      description: "Ruang diskusi tersedia untuk kegiatan kelompok",
    },
    {
      icon: Heart,
      title: "Program Literasi",
      description: "Berbagai program untuk meningkatkan minat baca masyarakat",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Operating Hours */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-primary" />
                Jam Operasional
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {operatingHours.map((schedule) => (
                  <div key={schedule.day} className="flex justify-between items-center">
                    <span className="text-foreground">{schedule.day}</span>
                    <span className={`font-medium ${schedule.hours === "Tutup" ? "text-destructive" : "text-primary"}`}>
                      {schedule.hours}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Contact & Location */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <Card className="h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5 text-primary" />
                Lokasi & Kontak
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <p className="text-foreground font-medium">Ruang Literasi Kaliurang</p>
                <p className="text-muted-foreground text-sm">
                  Jl. Kaliurang Km. 19.5, Hargobinangun,<br />
                  Pakem, Sleman, Yogyakarta
                </p>
              </div>
              <div className="space-y-2">
                <a href="https://wa.me/6282230920864" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <Phone size={16} />
                  +62 822-3092-0864
                </a>
                <a href="mailto:info@ruangliterasikaliurang.id" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                  <Mail size={16} />
                  info@ruangliterasikaliurang.id
                </a>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Services */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <Card>
          <CardHeader>
            <CardTitle>Layanan Perpustakaan</CardTitle>
            <CardDescription>
              Berbagai layanan yang tersedia untuk pengunjung
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {services.map((service, index) => (
                <div key={service.title} className="text-center p-4">
                  <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-3">
                    <service.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h4 className="font-semibold text-foreground mb-1">{service.title}</h4>
                  <p className="text-sm text-muted-foreground">{service.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Rules */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-primary" />
              Tata Tertib Perpustakaan
            </CardTitle>
            <CardDescription>
              Mohon patuhi peraturan berikut demi kenyamanan bersama
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {rules.map((rule, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="w-6 h-6 bg-primary/10 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-medium text-primary">
                    {index + 1}
                  </span>
                  <span className="text-muted-foreground">{rule}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
};

export default LibraryInfo;

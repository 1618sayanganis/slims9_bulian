// Seed data untuk aplikasi Ruang Literasi Kaliurang
// Data ini bisa dipindahkan ke database nantinya

import facilityLibrary from "@/assets/facility-library.jpg";
import facilityChildren from "@/assets/facility-children.jpg";
import facilityStudio from "@/assets/facility-studio.jpg";
import facilityPendopo from "@/assets/facility-pendopo.jpg";
import facilityWorkspace from "@/assets/facility-workspace.jpg";
import facilityGuesthouse from "@/assets/facility-guesthouse.jpg";
import programDiscussion from "@/assets/program-discussion.jpg";
import programEnglish from "@/assets/program-english.jpg";

// Types
export interface Facility {
  id: string;
  image: string;
  title: string;
  category: string;
  description: string;
}

export interface FacilityDetail {
  images: string[];
  fullDescription: string;
  features: string[];
  hours: string;
  capacity: string;
}

export interface ProgramSchedule {
  day: string;
  time: string;
  frequency: string;
}

export interface Program {
  id: string;
  image: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  schedule: ProgramSchedule[];
  location: string;
  capacity: string;
  facilitator: string;
}

// Facilities Data
export const facilities: Facility[] = [
  {
    id: "perpustakaan-angku-navis",
    image: facilityLibrary,
    title: "Perpustakaan Angku Navis",
    category: "Fasilitas",
    description: "Perpustakaan utama dengan koleksi lebih dari 10.000 buku dari berbagai genre dan kategori.",
  },
  {
    id: "pustaka-anak-rakyat",
    image: facilityChildren,
    title: "Pustaka Anak Rakyat",
    category: "Fasilitas",
    description: "Ruang baca khusus anak dengan suasana yang menyenangkan dan koleksi buku anak yang lengkap.",
  },
  {
    id: "surya-paloh-studio",
    image: facilityStudio,
    title: "Surya Paloh Studio",
    category: "Fasilitas",
    description: "Studio podcast dan recording profesional untuk kegiatan produksi konten audio visual.",
  },
  {
    id: "pendopo-wahidin",
    image: facilityPendopo,
    title: "Pendopo Wahidin",
    category: "Fasilitas",
    description: "Pendopo tradisional untuk kegiatan diskusi, seminar, dan acara komunitas.",
  },
  {
    id: "guest-house",
    image: facilityGuesthouse,
    title: "Guest House",
    category: "Akomodasi",
    description: "Penginapan nyaman untuk tamu dan peserta kegiatan yang datang dari luar kota.",
  },
  {
    id: "workspace",
    image: facilityWorkspace,
    title: "Workspace",
    category: "Fasilitas",
    description: "Ruang kerja bersama dengan fasilitas lengkap untuk bekerja dan berkolaborasi.",
  },
];

// Facility Details
export const facilityDetails: Record<string, FacilityDetail> = {
  "perpustakaan-angku-navis": {
    images: [facilityLibrary, facilityStudio, facilityPendopo],
    fullDescription: "Perpustakaan Angku Navis adalah jantung dari Ruang Literasi Kaliurang. Dinamai untuk menghormati penulis besar Indonesia, A.A. Navis, perpustakaan ini menyimpan lebih dari 10.000 koleksi buku dari berbagai genre: sastra, filsafat, sejarah, sains, dan banyak lagi. Ruangan ini didesain dengan konsep terbuka namun tetap nyaman, memadukan arsitektur modern dengan sentuhan tradisional Jawa. Pengunjung dapat menikmati suasana yang tenang untuk membaca, belajar, atau sekadar berdiskusi.",
    features: ["Koleksi 10.000+ buku", "WiFi gratis", "Ruang baca yang nyaman", "AC & ventilasi baik", "Katalog digital"],
    hours: "Senin - Sabtu: 09.00 - 21.00 WIB",
    capacity: "50 orang",
  },
  "pustaka-anak-rakyat": {
    images: [facilityChildren, facilityLibrary, facilityPendopo],
    fullDescription: "Pustaka Anak Rakyat adalah ruang khusus yang dirancang untuk menumbuhkan kecintaan membaca pada anak-anak sejak dini. Dengan interior berwarna-warni dan furniture yang ramah anak, ruangan ini menjadi tempat favorit bagi keluarga yang berkunjung. Koleksi buku anak meliputi cerita rakyat Indonesia, buku edukatif, komik edukasi, dan buku bergambar dari berbagai negara.",
    features: ["Koleksi buku anak lengkap", "Area bermain edukatif", "Storytelling rutin", "Furniture ramah anak", "Program belajar menyenangkan"],
    hours: "Senin - Sabtu: 09.00 - 17.00 WIB",
    capacity: "30 anak + pendamping",
  },
  "surya-paloh-studio": {
    images: [facilityStudio, facilityLibrary, facilityChildren],
    fullDescription: "Surya Paloh Studio adalah fasilitas produksi audio visual profesional yang tersedia untuk publik. Dilengkapi dengan peralatan recording berkualitas tinggi, studio ini mendukung berbagai kegiatan kreatif seperti podcast, rekaman musik, voice over, dan produksi video. Studio ini menjadi wadah bagi kreator konten untuk menghasilkan karya berkualitas.",
    features: ["Peralatan recording profesional", "Ruang kedap suara", "Pencahayaan studio", "Editing station", "Technical support"],
    hours: "Dengan reservasi",
    capacity: "6 orang per sesi",
  },
  "pendopo-wahidin": {
    images: [facilityPendopo, facilityLibrary, facilityStudio],
    fullDescription: "Pendopo Wahidin adalah ruang terbuka bergaya arsitektur Jawa yang dinamai menghormati dr. Wahidin Soedirohoesodo, tokoh kebangkitan nasional. Pendopo ini menjadi tempat untuk berbagai kegiatan komunitas seperti diskusi publik, seminar, workshop, pertunjukan seni, dan acara budaya. Dengan kapasitas besar dan suasana yang asri, Pendopo Wahidin menjadi jantung aktivitas sosial di RLK.",
    features: ["Arsitektur Jawa tradisional", "Kapasitas besar", "Sound system", "Proyektor & layar", "Area outdoor"],
    hours: "Dengan reservasi",
    capacity: "100 orang",
  },
  "guest-house": {
    images: [facilityGuesthouse, facilityWorkspace, facilityPendopo],
    fullDescription: "Guest House Ruang Literasi Kaliurang menyediakan penginapan nyaman bagi tamu, peneliti, dan peserta kegiatan yang datang dari luar kota. Dengan suasana yang tenang dan asri khas pegunungan, Guest House ini menawarkan pengalaman menginap yang menyegarkan. Fasilitas lengkap tersedia untuk mendukung produktivitas sekaligus relaksasi.",
    features: ["Kamar nyaman", "WiFi gratis", "Sarapan", "Taman asri", "Akses ke semua fasilitas RLK"],
    hours: "Check-in: 14.00 WIB, Check-out: 12.00 WIB",
    capacity: "10 kamar",
  },
  "workspace": {
    images: [facilityWorkspace, facilityLibrary, facilityStudio],
    fullDescription: "Workspace Ruang Literasi Kaliurang adalah ruang kerja bersama (co-working space) yang dirancang untuk mendukung produktivitas dan kolaborasi. Dengan desain modern dan fasilitas lengkap, workspace ini cocok untuk pekerja remote, freelancer, startup, dan siapa saja yang membutuhkan tempat kerja yang kondusif.",
    features: ["Meja kerja individual", "Ruang meeting", "WiFi kecepatan tinggi", "Printer & scanner", "Pantry"],
    hours: "Senin - Sabtu: 08.00 - 22.00 WIB",
    capacity: "20 orang",
  },
};

// Programs Data
export const programs: Program[] = [
  {
    id: "school-of-thought",
    image: programDiscussion,
    title: "School of Thought",
    shortDescription: "Forum diskusi dan berbagi pemikiran untuk mengembangkan wawasan kritis.",
    fullDescription: `School of Thought adalah program unggulan Ruang Literasi Kaliurang yang dirancang sebagai forum diskusi intelektual. Program ini menghadirkan berbagai pembicara dari latar belakang yang beragam untuk membahas isu-isu kontemporer, filsafat, sosial, dan budaya.

Peserta diajak untuk berpikir kritis, mengajukan pertanyaan, dan berbagi perspektif dalam suasana yang terbuka dan inklusif. Program ini bertujuan untuk menumbuhkan budaya berpikir dan berdialog yang sehat di kalangan masyarakat.`,
    schedule: [
      { day: "Sabtu", time: "16:00 - 18:00 WIB", frequency: "Minggu ke-2 & ke-4" }
    ],
    location: "Pendopo Ruang Literasi Kaliurang",
    capacity: "30 peserta",
    facilitator: "Tim Fasilitator RLK"
  },
  {
    id: "english-conversation",
    image: programEnglish,
    title: "English Conversation Class",
    shortDescription: "Kelas percakapan bahasa Inggris untuk meningkatkan kemampuan komunikasi.",
    fullDescription: `English Conversation Class adalah program pembelajaran bahasa Inggris yang fokus pada kemampuan berbicara dan mendengar. Kelas ini dirancang untuk peserta dari berbagai tingkat kemampuan, dari pemula hingga menengah.

Metode pembelajaran yang digunakan adalah praktik langsung dengan berbagai topik menarik dan relevan. Peserta akan diajak berdiskusi, bermain peran, dan melakukan presentasi dalam bahasa Inggris dengan suasana yang menyenangkan dan tidak kaku.`,
    schedule: [
      { day: "Minggu", time: "09:00 - 11:00 WIB", frequency: "Setiap Minggu" }
    ],
    location: "Ruang Kelas Ruang Literasi Kaliurang",
    capacity: "20 peserta",
    facilitator: "Volunteer Pengajar Bahasa Inggris"
  },
  {
    id: "ruang-sinau",
    image: programDiscussion,
    title: "Ruang Sinau",
    shortDescription: "Ruang belajar bersama untuk berbagai topik dan keahlian.",
    fullDescription: `Ruang Sinau adalah program belajar bersama yang terbuka untuk siapa saja yang ingin mempelajari berbagai topik. Program ini menggunakan konsep peer learning di mana peserta dapat saling berbagi pengetahuan dan pengalaman.

Topik yang dibahas beragam, mulai dari akademik, keterampilan praktis, hingga pengembangan diri. Setiap sesi difasilitasi oleh narasumber yang kompeten di bidangnya dan terbuka untuk diskusi interaktif.`,
    schedule: [
      { day: "Rabu", time: "15:00 - 17:00 WIB", frequency: "Setiap Minggu" }
    ],
    location: "Perpustakaan Ruang Literasi Kaliurang",
    capacity: "25 peserta",
    facilitator: "Narasumber Tamu & Tim RLK"
  },
  {
    id: "klub-kreatif-bintari",
    image: programEnglish,
    title: "Klub Kreatif Bintari",
    shortDescription: "Wadah kreativitas untuk mengembangkan bakat seni dan karya.",
    fullDescription: `Klub Kreatif Bintari adalah wadah bagi anak-anak dan remaja untuk mengeksplorasi dan mengembangkan bakat kreatif mereka. Program ini mencakup berbagai aktivitas seperti menggambar, melukis, kerajinan tangan, dan seni pertunjukan.

Setiap kegiatan dirancang untuk merangsang kreativitas dan imajinasi peserta. Hasil karya akan dipamerkan secara berkala untuk memberikan apresiasi dan motivasi kepada para peserta.`,
    schedule: [
      { day: "Sabtu", time: "09:00 - 12:00 WIB", frequency: "Setiap Minggu" }
    ],
    location: "Studio Kreatif Ruang Literasi Kaliurang",
    capacity: "15 peserta",
    facilitator: "Tim Kreator RLK"
  },
  {
    id: "kalam-sore",
    image: programDiscussion,
    title: "Kalam Sore",
    shortDescription: "Diskusi santai sore hari tentang berbagai isu dan pemikiran.",
    fullDescription: `Kalam Sore adalah sesi diskusi informal yang diadakan pada sore hari. Program ini menghadirkan suasana yang santai namun tetap bermakna untuk membahas berbagai topik aktual dan isu-isu yang relevan dengan kehidupan sehari-hari.

Peserta bebas membawa topik untuk didiskusikan bersama. Tidak ada format baku, yang ada hanya percakapan yang mengalir dan pertukaran ide yang inspiratif ditemani secangkir kopi atau teh.`,
    schedule: [
      { day: "Jumat", time: "16:00 - 18:00 WIB", frequency: "Minggu ke-1 & ke-3" }
    ],
    location: "Teras Ruang Literasi Kaliurang",
    capacity: "20 peserta",
    facilitator: "Komunitas RLK"
  },
  {
    id: "laman-cerita",
    image: programEnglish,
    title: "Laman Cerita",
    shortDescription: "Program literasi untuk menumbuhkan minat baca dan menulis.",
    fullDescription: `Laman Cerita adalah program literasi yang berfokus pada pengembangan minat baca dan kemampuan menulis. Program ini mencakup kegiatan membaca bersama, bedah buku, workshop menulis kreatif, dan berbagi cerita.

Peserta akan diajak untuk mengeksplorasi dunia literasi dengan cara yang menyenangkan. Dari menulis puisi, cerpen, hingga esai, semua bentuk ekspresi tulis didukung dan diapresiasi dalam program ini.`,
    schedule: [
      { day: "Minggu", time: "14:00 - 16:00 WIB", frequency: "Minggu ke-2 & ke-4" }
    ],
    location: "Perpustakaan Ruang Literasi Kaliurang",
    capacity: "20 peserta",
    facilitator: "Tim Literasi RLK"
  }
];

// Helper functions to get data
export const getFacilityById = (id: string): Facility | undefined => {
  return facilities.find(f => f.id === id);
};

export const getFacilityDetailById = (id: string): FacilityDetail | undefined => {
  return facilityDetails[id];
};

export const getProgramById = (id: string): Program | undefined => {
  return programs.find(p => p.id === id);
};

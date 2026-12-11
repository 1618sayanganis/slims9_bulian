<?php
/**
 * Kaliurang Landing Page for SLiMS 9 Bulian
 */
if (!defined('INDEX_AUTH')) {
    die('can not access this file directly');
}

// Handle feedback submission
$feedbackSuccess = false;
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['kaliurang_feedback_submit']) && isset($dbs)) {
    $senderName = trim($_POST['sender_name'] ?? '');
    $senderEmail = trim($_POST['sender_email'] ?? '');
    $message = trim($_POST['message'] ?? '');
    if ($senderName !== '' && $message !== '') {
        $stmt = $dbs->prepare('INSERT INTO kaliurang_feedback (sender_name, sender_email, message) VALUES (?, ?, ?)');
        if ($stmt) {
            $stmt->bind_param('sss', $senderName, $senderEmail, $message);
            $stmt->execute();
            $feedbackSuccess = true;
        }
    }
}

// Fetch live SLiMS stats
$biblioCount = 0;
$itemCount = 0;
$memberCount = 0;
$recentBooks = [];
$upcomingEvents = [];

if (isset($dbs)) {
    $biblioCount = (int)($dbs->query('SELECT COUNT(*) FROM biblio')->fetch_row()[0] ?? 0);
    $itemCount = (int)($dbs->query('SELECT COUNT(*) FROM item')->fetch_row()[0] ?? 0);
    $memberCount = (int)($dbs->query('SELECT COUNT(*) FROM member')->fetch_row()[0] ?? 0);
    $res = $dbs->query('SELECT biblio_id, title, image, publish_year FROM biblio ORDER BY last_update DESC LIMIT 6');
    if ($res) {
        while ($row = $res->fetch_assoc()) {
            $recentBooks[] = $row;
        }
    }
    $evRes = $dbs->query('SELECT id, slug, title, description, event_date, location FROM kaliurang_events WHERE is_active = 1 AND event_date >= NOW() ORDER BY event_date ASC LIMIT 3');
    if ($evRes) {
        while ($row = $evRes->fetch_assoc()) {
            $upcomingEvents[] = $row;
        }
    }
}

$imgBase = SWB . 'template/kaliurang/assets/images/';
?>

<div class="font-sans text-slate-800 bg-white">
  <!-- Navbar -->
  <header class="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
      <a href="index.php" class="flex items-center gap-3 no-underline text-slate-900">
        <img src="<?php echo $imgBase; ?>logo.png" alt="Logo" class="h-10 w-10 object-contain rounded-lg" onerror="this.style.display='none'">
        <div>
          <div class="font-serif font-bold text-lg leading-tight text-kaliurang-700">
            <?php echo htmlspecialchars($sysconf['library_name'] ?? 'Perpustakaan'); ?>
          </div>
          <div class="text-xs text-slate-500"><?php echo htmlspecialchars($sysconf['library_subname'] ?? 'SLiMS 9 Bulian'); ?></div>
        </div>
      </a>

      <nav class="hidden md:flex items-center gap-5 text-sm font-medium">
        <a href="index.php" class="text-emerald-700 hover:text-emerald-600 no-underline">Beranda</a>
        <a href="index.php?p=booking_fasilitas" class="text-slate-600 hover:text-emerald-600 no-underline">Booking Fasilitas</a>
        <a href="index.php?p=daftar_event" class="text-slate-600 hover:text-emerald-600 no-underline">Agenda</a>
        <a href="index.php?p=artikel" class="text-slate-600 hover:text-emerald-600 no-underline">Artikel</a>
        <a href="index.php?p=donasi_buku" class="text-slate-600 hover:text-emerald-600 no-underline">Donasi Buku</a>
        <a href="index.php?p=relawan" class="text-slate-600 hover:text-emerald-600 no-underline">Relawan</a>
        <a href="index.php?p=visitor" class="text-slate-600 hover:text-emerald-600 no-underline">Buku Tamu</a>
        <a href="index.php?p=member" class="px-4 py-2 rounded-lg bg-emerald-700 text-white hover:bg-emerald-800 no-underline transition">Area Anggota</a>
      </nav>
    </div>
  </header>

  <!-- Hero Section -->
  <section class="relative overflow-hidden bg-slate-100 text-slate-900">
    <img src="<?php echo $imgBase; ?>hero-building.jpg" alt="Perpustakaan" class="absolute inset-0 w-full h-full object-cover opacity-35">
    <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28">
      <div class="max-w-3xl">
        <span class="inline-block px-3 py-1 rounded-full bg-slate-900/10 text-slate-800 text-xs font-semibold tracking-wider uppercase mb-4">
          Ruang Literasi &amp; Kolaborasi
        </span>
        <h1 class="font-serif text-4xl sm:text-5xl font-bold leading-tight mb-4 text-slate-900">
          <?php echo htmlspecialchars($sysconf['library_name'] ?? 'Perpustakaan'); ?>
        </h1>
        <p class="text-lg text-slate-700 mb-8">
          Temukan ribuan koleksi buku, ruang baca nyaman, program literasi, dan komunitas belajar terbuka untuk semua.
        </p>

        <!-- SLiMS OPAC Search Form -->
        <form action="index.php" method="get" class="flex flex-col sm:flex-row gap-2 bg-white p-2 rounded-xl shadow-xl">
          <input
            type="text"
            name="keywords"
            placeholder="Cari judul buku, pengarang, ISBN, atau subjek..."
            class="flex-1 px-4 py-3 text-slate-800 rounded-lg border-0 focus:outline-none text-base"
          >
          <input type="hidden" name="search" value="search">
          <button type="submit" class="px-6 py-3 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold transition cursor-pointer border-0">
            Cari Koleksi
          </button>
        </form>

        <!-- Live Stats -->
        <div class="grid grid-cols-3 gap-6 mt-10 pt-8 border-t border-slate-900/15 max-w-lg">
          <div>
            <div class="text-2xl sm:text-3xl font-bold text-slate-900"><?php echo number_format($biblioCount); ?></div>
            <div class="text-xs sm:text-sm text-slate-700">Judul Koleksi</div>
          </div>
          <div>
            <div class="text-2xl sm:text-3xl font-bold text-slate-900"><?php echo number_format($itemCount); ?></div>
            <div class="text-xs sm:text-sm text-slate-700">Eksemplar</div>
          </div>
          <div>
            <div class="text-2xl sm:text-3xl font-bold text-slate-900"><?php echo number_format($memberCount); ?></div>
            <div class="text-xs sm:text-sm text-slate-700">Anggota Aktif</div>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Facilities Section -->
  <section id="fasilitas" class="py-16 bg-kaliurang-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-12">
        <h2 class="font-serif text-3xl font-bold text-slate-900 mb-3">Fasilitas Kami</h2>
        <p class="text-slate-600">Berbagai ruang yang dirancang untuk membaca, berdiskusi, dan berkarya.</p>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <?php
        $facilities = [
            ['img' => 'facility-library.jpg', 'title' => 'Ruang Baca Utama', 'desc' => 'Koleksi buku lengkap dengan suasana tenang dan pencahayaan alami.'],
            ['img' => 'facility-children.jpg', 'title' => 'Pojok Baca Anak', 'desc' => 'Ruang ramah anak dengan koleksi buku cerita bergambar dan edukatif.'],
            ['img' => 'facility-workspace.jpg', 'title' => 'Co-Working Space', 'desc' => 'Area kerja kolaboratif dilengkapi Wi-Fi cepat dan stopkontak.'],
            ['img' => 'facility-pendopo.jpg', 'title' => 'Pendopo Diskusi', 'desc' => 'Ruang terbuka untuk bedah buku, seminar, dan pertemuan komunitas.'],
            ['img' => 'facility-studio.jpg', 'title' => 'Studio Multimedia', 'desc' => 'Fasilitas produksi konten audio-visual dan dokumentasi literasi.'],
            ['img' => 'facility-guesthouse.jpg', 'title' => 'Guesthouse Peneliti', 'desc' => 'Akomodasi nyaman bagi peneliti dan tamu program residensi.'],
        ];
        foreach ($facilities as $fac): ?>
          <div class="bg-white rounded-2xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition">
            <img src="<?php echo $imgBase . $fac['img']; ?>" alt="<?php echo $fac['title']; ?>" class="w-full h-48 object-cover">
            <div class="p-5">
              <h3 class="font-bold text-lg text-slate-900 mb-1"><?php echo $fac['title']; ?></h3>
              <p class="text-sm text-slate-600 m-0"><?php echo $fac['desc']; ?></p>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- Programs Section -->
  <section id="program" class="py-16 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-12">
        <h2 class="font-serif text-3xl font-bold text-slate-900 mb-3">Program Unggulan</h2>
        <p class="text-slate-600">Kegiatan rutin untuk menumbuhkan budaya baca dan keterampilan bersama.</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div class="flex flex-col sm:flex-row bg-kaliurang-50 rounded-2xl overflow-hidden border border-slate-100">
          <img src="<?php echo $imgBase; ?>program-discussion.jpg" alt="Diskusi Buku" class="w-full sm:w-48 h-48 sm:h-auto object-cover">
          <div class="p-6 flex flex-col justify-center">
            <span class="text-xs font-semibold uppercase tracking-wider text-kaliurang-600 mb-1">Rutin Mingguan</span>
            <h3 class="font-bold text-xl text-slate-900 mb-2">Klub Diskusi &amp; Bedah Buku</h3>
            <p class="text-sm text-slate-600 m-0">Forum terbuka membahas buku pilihan bersama penulis dan pegiat literasi.</p>
          </div>
        </div>
        <div class="flex flex-col sm:flex-row bg-kaliurang-50 rounded-2xl overflow-hidden border border-slate-100">
          <img src="<?php echo $imgBase; ?>program-english.jpg" alt="English Club" class="w-full sm:w-48 h-48 sm:h-auto object-cover">
          <div class="p-6 flex flex-col justify-center">
            <span class="text-xs font-semibold uppercase tracking-wider text-kaliurang-600 mb-1">Kelas Bahasa</span>
            <h3 class="font-bold text-xl text-slate-900 mb-2">English Conversation Club</h3>
            <p class="text-sm text-slate-600 m-0">Latihan percakapan bahasa Inggris santai dan interaktif untuk semua level.</p>
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- Recent Books from SLiMS MariaDB -->
  <section id="koleksi" class="py-16 bg-slate-50">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h2 class="font-serif text-3xl font-bold text-slate-900 mb-1">Koleksi Terbaru</h2>
          <p class="text-slate-600 m-0">Buku-buku terbaru yang baru masuk katalog perpustakaan.</p>
        </div>
        <a href="index.php?search=search" class="text-sm font-semibold text-kaliurang-600 hover:text-kaliurang-700 no-underline">Lihat Semua &rarr;</a>
      </div>

      <?php if (!empty($recentBooks)): ?>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          <?php foreach ($recentBooks as $book): ?>
            <a href="index.php?p=show_detail&id=<?php echo (int)$book['biblio_id']; ?>" class="group bg-white rounded-xl overflow-hidden shadow-sm border border-slate-100 hover:shadow-md transition no-underline text-slate-800">
              <div class="aspect-[3/4] bg-slate-200 overflow-hidden">
                <?php if (!empty($book['image'])): ?>
                  <img src="<?php echo SWB; ?>images/docs/<?php echo htmlspecialchars($book['image']); ?>" alt="<?php echo htmlspecialchars($book['title']); ?>" class="w-full h-full object-cover group-hover:scale-105 transition">
                <?php else: ?>
                  <div class="w-full h-full flex items-center justify-center text-slate-400 text-xs p-3 text-center">No Cover</div>
                <?php endif; ?>
              </div>
              <div class="p-3">
                <div class="font-semibold text-sm line-clamp-2 group-hover:text-kaliurang-600"><?php echo htmlspecialchars($book['title']); ?></div>
                <div class="text-xs text-slate-500 mt-1"><?php echo htmlspecialchars($book['publish_year'] ?? ''); ?></div>
              </div>
            </a>
          <?php endforeach; ?>
        </div>
      <?php else: ?>
        <p class="text-slate-500">Belum ada koleksi buku.</p>
      <?php endif; ?>
    </div>
  </section>

  <!-- Upcoming Events Section -->
  <section id="agenda" class="py-16 bg-white">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="text-center max-w-2xl mx-auto mb-12">
        <h2 class="font-serif text-3xl font-bold text-slate-900 mb-3">Agenda Mendatang</h2>
        <p class="text-slate-600">Ikuti berbagai kegiatan literasi, diskusi, dan lokakarya terbuka.</p>
      </div>
      <?php if (!empty($upcomingEvents)): ?>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <?php foreach ($upcomingEvents as $ev): ?>
            <div class="bg-slate-50 rounded-2xl p-6 border border-slate-200 flex flex-col justify-between">
              <div>
                <div class="text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-2">
                  <?php echo date('d M Y, H:i', strtotime($ev['event_date'])); ?> WIB
                </div>
                <h3 class="font-bold text-xl text-slate-900 mb-2"><?php echo htmlspecialchars($ev['title']); ?></h3>
                <p class="text-sm text-slate-600 mb-4"><?php echo htmlspecialchars($ev['description']); ?></p>
              </div>
              <div class="text-xs text-slate-500 pt-4 border-t border-slate-200">
                Lokasi: <?php echo htmlspecialchars($ev['location'] ?? 'Perpustakaan'); ?>
              </div>
            </div>
          <?php endforeach; ?>
        </div>
      <?php else: ?>
        <p class="text-center text-slate-500">Belum ada agenda mendatang.</p>
      <?php endif; ?>
    </div>
  </section>

  <!-- Feedback Section -->
  <section id="masukan" class="py-16 bg-slate-50">
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
        <h2 class="font-serif text-2xl font-bold text-slate-900 mb-2">Saran &amp; Masukan</h2>
        <p class="text-sm text-slate-600 mb-6">Bantu kami meningkatkan layanan perpustakaan dan komunitas.</p>

        <?php if ($feedbackSuccess): ?>
          <div class="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
            Terima kasih! Masukan Anda telah kami terima.
          </div>
        <?php endif; ?>

        <form method="post" action="index.php#masukan" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Nama *</label>
              <input type="text" name="sender_name" required class="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm">
            </div>
            <div>
              <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
              <input type="email" name="sender_email" class="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm">
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700 mb-1">Pesan / Masukan *</label>
            <textarea name="message" rows="3" required class="w-full px-4 py-2.5 rounded-lg border border-slate-300 focus:outline-none focus:border-emerald-600 text-sm"></textarea>
          </div>
          <button type="submit" name="kaliurang_feedback_submit" value="1" class="px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm transition cursor-pointer border-0">
            Kirim Masukan
          </button>
        </form>
      </div>
    </div>
  </section>
</div>

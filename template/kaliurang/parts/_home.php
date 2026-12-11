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

// Fetch live SLiMS & Kaliurang data
$biblioCount = 0;
$itemCount = 0;
$memberCount = 0;
$recentBooks = [];
$upcomingEvents = [];
$latestArticles = [];

if (isset($dbs)) {
    $biblioCount = (int)($dbs->query('SELECT COUNT(*) FROM biblio')->fetch_row()[0] ?? 0);
    $itemCount = (int)($dbs->query('SELECT COUNT(*) FROM item')->fetch_row()[0] ?? 0);
    $memberCount = (int)($dbs->query('SELECT COUNT(*) FROM member')->fetch_row()[0] ?? 0);

    $res = $dbs->query('SELECT biblio_id, title, image, publish_year FROM biblio ORDER BY last_update DESC LIMIT 6');
    if ($res) {
        while ($row = $res->fetch_assoc()) $recentBooks[] = $row;
    }

    $evRes = $dbs->query('SELECT id, slug, title, description, event_date, location, image FROM kaliurang_events WHERE is_active = 1 ORDER BY event_date DESC LIMIT 3');
    if ($evRes) {
        while ($row = $evRes->fetch_assoc()) $upcomingEvents[] = $row;
    }

    $facList = [];
    $facRes = $dbs->query('SELECT slug, title, description, image FROM kaliurang_facilities WHERE is_active = 1 ORDER BY id ASC LIMIT 6');
    if ($facRes) {
        while ($row = $facRes->fetch_assoc()) $facList[] = $row;
    }

    $progList = [];
    $progRes = $dbs->query('SELECT slug, title, category, schedule_info, description, image FROM kaliurang_programs WHERE is_active = 1 ORDER BY id ASC LIMIT 4');
    if ($progRes) {
        while ($row = $progRes->fetch_assoc()) $progList[] = $row;
    }

    $artRes = $dbs->query('SELECT slug, title, excerpt, image, published_at FROM kaliurang_articles WHERE is_published = 1 ORDER BY published_at DESC LIMIT 3');
    if ($artRes) {
        while ($row = $artRes->fetch_assoc()) $latestArticles[] = $row;
    }
}

$imgBase = SWB . 'template/kaliurang/assets/images/';
?>

<style>
  .reveal { opacity: 0; transform: translateY(24px); transition: opacity .7s cubic-bezier(.16,1,.3,1), transform .7s cubic-bezier(.16,1,.3,1); }
  .reveal.visible { opacity: 1; transform: translateY(0); }
  @keyframes heroFade { from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: translateY(0); } }
  .hero-animate { animation: heroFade .8s cubic-bezier(.16,1,.3,1) forwards; }
  @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
  .marquee-track { display: flex; width: max-content; animation: marquee 25s linear infinite; }
</style>

<div class="font-sans text-neutral-100 bg-[#0a0a0a]">
  <?php include __DIR__ . '/navbar.php'; ?>

  <!-- Hero Section (Full-screen centered, dark overlay, marquee) -->
  <section class="relative min-h-[88vh] flex items-center justify-center overflow-hidden bg-[#0a0a0a] text-white">
    <img src="<?php echo $imgBase; ?>hero-building.jpg" alt="Ruang Literasi Kaliurang" class="absolute inset-0 w-full h-full object-cover opacity-45">
    <div class="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-[#0a0a0a]"></div>

    <!-- Marquee Text -->
    <div class="absolute bottom-4 left-0 right-0 overflow-hidden pointer-events-none opacity-15">
      <div class="marquee-track text-6xl sm:text-8xl font-extrabold uppercase tracking-widest text-white whitespace-nowrap">
        <span>Literasi &nbsp;&nbsp; Kolaborasi &nbsp;&nbsp; Komunitas &nbsp;&nbsp; Literasi &nbsp;&nbsp; Kolaborasi &nbsp;&nbsp; Komunitas &nbsp;&nbsp;</span>
        <span>Literasi &nbsp;&nbsp; Kolaborasi &nbsp;&nbsp; Komunitas &nbsp;&nbsp; Literasi &nbsp;&nbsp; Kolaborasi &nbsp;&nbsp; Komunitas &nbsp;&nbsp;</span>
      </div>
    </div>

    <div class="relative z-10 text-center px-6 max-w-4xl mx-auto hero-animate">
      <span class="inline-block px-3 py-1 rounded-full bg-red-600/20 border border-red-500/30 text-red-400 text-xs font-semibold tracking-wider uppercase mb-5">
        Ruang Literasi &amp; Kolaborasi
      </span>
      <h1 class="text-4xl sm:text-6xl font-extrabold leading-tight mb-5 text-white">
        <?php echo htmlspecialchars($sysconf['library_name'] ?? 'Perpustakaan'); ?>
      </h1>
      <p class="text-lg text-neutral-300 mb-8 max-w-2xl mx-auto">
        Temukan ribuan koleksi buku, ruang baca nyaman, program literasi, dan komunitas belajar terbuka untuk semua.
      </p>

      <!-- SLiMS OPAC Search Form -->
      <form action="index.php" method="get" class="flex flex-col sm:flex-row gap-2 bg-[#141414] border border-neutral-800 p-2 rounded-xl shadow-2xl max-w-2xl mx-auto">
        <input type="text" name="keywords" placeholder="Cari judul buku, pengarang, ISBN, atau subjek..." class="flex-1 px-4 py-3 bg-transparent text-white placeholder-neutral-500 rounded-lg border-0 focus:outline-none text-base">
        <input type="hidden" name="search" value="search">
        <button type="submit" class="px-6 py-3 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold transition cursor-pointer border-0">
          Cari Koleksi
        </button>
      </form>

      <!-- Live Stats -->
      <div class="grid grid-cols-3 gap-6 mt-10 pt-8 border-t border-white/15 max-w-lg mx-auto">
        <div>
          <div class="text-2xl sm:text-3xl font-bold text-white"><?php echo number_format($biblioCount); ?></div>
          <div class="text-xs sm:text-sm text-neutral-400">Judul Koleksi</div>
        </div>
        <div>
          <div class="text-2xl sm:text-3xl font-bold text-white"><?php echo number_format($itemCount); ?></div>
          <div class="text-xs sm:text-sm text-neutral-400">Eksemplar</div>
        </div>
        <div>
          <div class="text-2xl sm:text-3xl font-bold text-white"><?php echo number_format($memberCount); ?></div>
          <div class="text-xs sm:text-sm text-neutral-400">Anggota Aktif</div>
        </div>
      </div>
    </div>
  </section>

  <!-- Facilities Section -->
  <section id="fasilitas" class="py-16 bg-[#111111]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
        <div>
          <h2 class="font-serif text-3xl font-bold text-white mb-2">Fasilitas Kami</h2>
          <p class="text-neutral-400 m-0">Berbagai ruang yang dirancang untuk membaca, berdiskusi, dan berkarya.</p>
        </div>
        <a href="index.php?p=booking_fasilitas" class="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold no-underline transition">Booking Ruangan &rarr;</a>
      </div>
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <?php foreach ($facList as $fac): ?>
          <div class="group bg-[#161616] rounded-2xl overflow-hidden shadow-sm border border-neutral-800 hover:shadow-lg hover:-translate-y-1 transition duration-300">
            <div class="overflow-hidden h-48 bg-neutral-800">
              <?php if (!empty($fac['image'])): ?>
                <img src="<?php echo htmlspecialchars($fac['image']); ?>" alt="<?php echo htmlspecialchars($fac['title']); ?>" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
              <?php endif; ?>
            </div>
            <div class="p-5">
              <h3 class="font-bold text-lg text-white mb-1"><?php echo htmlspecialchars($fac['title']); ?></h3>
              <p class="text-sm text-neutral-400 line-clamp-2 m-0"><?php echo htmlspecialchars($fac['description']); ?></p>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- About Section -->
  <section class="py-16 bg-[#0a0a0a]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center reveal">
      <div class="rounded-2xl overflow-hidden shadow-md">
        <img src="<?php echo $imgBase; ?>hero-building.jpg" alt="Tentang Kami" class="w-full h-80 object-cover">
      </div>
      <div>
        <span class="text-xs font-semibold uppercase tracking-wider text-red-400">Tentang Kami</span>
        <h2 class="font-serif text-3xl font-bold text-white mt-2 mb-4">Membangun Ekosistem Literasi Terbuka</h2>
        <p class="text-neutral-400 leading-relaxed mb-4">
          <?php echo htmlspecialchars($sysconf['library_name'] ?? 'Perpustakaan'); ?> hadir sebagai ruang publik yang mempertemukan pembaca, penulis, peneliti, dan komunitas lintas disiplin di kaki Gunung Merapi.
        </p>
        <div class="flex flex-wrap gap-3">
          <a href="index.php?p=donasi_buku" class="px-5 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold no-underline transition">Donasi Buku</a>
          <a href="index.php?p=relawan" class="px-5 py-2.5 rounded-lg border border-neutral-700 hover:border-emerald-700 text-neutral-300 text-sm font-semibold no-underline transition">Jadi Relawan</a>
        </div>
      </div>
    </div>
  </section>

  <!-- Programs Section -->
  <section id="program" class="py-16 bg-[#111111]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
      <div class="text-center max-w-2xl mx-auto mb-12">
        <h2 class="font-serif text-3xl font-bold text-white mb-3">Program Unggulan</h2>
        <p class="text-neutral-400">Kegiatan rutin untuk menumbuhkan budaya baca dan keterampilan bersama.</p>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
        <?php foreach ($progList as $prog): ?>
          <div class="flex flex-col sm:flex-row bg-[#161616] rounded-2xl overflow-hidden border border-neutral-800 hover:shadow-md transition">
            <?php if (!empty($prog['image'])): ?>
              <img src="<?php echo htmlspecialchars($prog['image']); ?>" alt="<?php echo htmlspecialchars($prog['title']); ?>" class="w-full sm:w-48 h-48 sm:h-auto object-cover">
            <?php endif; ?>
            <div class="p-6 flex flex-col justify-center">
              <span class="text-xs font-semibold uppercase tracking-wider text-red-400 mb-1"><?php echo htmlspecialchars($prog['category'] ?: 'Program'); ?></span>
              <h3 class="font-bold text-xl text-white mb-2"><?php echo htmlspecialchars($prog['title']); ?></h3>
              <p class="text-sm text-neutral-400 line-clamp-2 m-0"><?php echo htmlspecialchars($prog['description']); ?></p>
            </div>
          </div>
        <?php endforeach; ?>
      </div>
    </div>
  </section>

  <!-- Latest Articles -->
  <?php if (!empty($latestArticles)): ?>
  <section class="py-16 bg-[#0a0a0a]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h2 class="font-serif text-3xl font-bold text-white mb-1">Artikel &amp; Berita Terbaru</h2>
          <p class="text-neutral-400 m-0">Ulasan buku, liputan kegiatan, dan catatan literasi.</p>
        </div>
        <a href="index.php?p=artikel" class="text-sm font-semibold text-red-400 hover:underline no-underline">Semua Artikel &rarr;</a>
      </div>
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <?php foreach ($latestArticles as $art): ?>
          <a href="index.php?p=artikel&slug=<?php echo urlencode($art['slug']); ?>" class="group bg-[#161616] rounded-2xl border border-neutral-800 overflow-hidden hover:shadow-lg hover:-translate-y-1 transition duration-300 no-underline text-neutral-100">
            <?php if (!empty($art['image'])): ?>
              <div class="h-44 overflow-hidden">
                <img src="<?php echo htmlspecialchars($art['image']); ?>" alt="<?php echo htmlspecialchars($art['title']); ?>" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
              </div>
            <?php endif; ?>
            <div class="p-5">
              <div class="text-xs text-neutral-400 mb-2"><?php echo date('d M Y', strtotime($art['published_at'])); ?></div>
              <h3 class="font-bold text-lg text-white mb-2 line-clamp-2 group-hover:text-red-400"><?php echo htmlspecialchars($art['title']); ?></h3>
              <p class="text-sm text-neutral-400 line-clamp-2 m-0"><?php echo htmlspecialchars($art['excerpt']); ?></p>
            </div>
          </a>
        <?php endforeach; ?>
      </div>
    </div>
  </section>
  <?php endif; ?>

  <!-- Recent Books from SLiMS MariaDB -->
  <section id="koleksi" class="py-16 bg-[#111111]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
      <div class="flex items-center justify-between mb-8">
        <div>
          <h2 class="font-serif text-3xl font-bold text-white mb-1">Koleksi Terbaru</h2>
          <p class="text-neutral-400 m-0">Buku-buku terbaru yang baru masuk katalog perpustakaan.</p>
        </div>
        <a href="index.php?search=search" class="text-sm font-semibold text-red-400 hover:underline no-underline">Lihat Semua &rarr;</a>
      </div>
      <?php if (!empty($recentBooks)): ?>
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-5">
          <?php foreach ($recentBooks as $book): ?>
            <a href="index.php?p=show_detail&id=<?php echo (int)$book['biblio_id']; ?>" class="group bg-[#161616] rounded-xl overflow-hidden shadow-sm border border-neutral-800 hover:shadow-md hover:-translate-y-1 transition duration-300 no-underline text-neutral-100">
              <div class="aspect-[3/4] bg-neutral-800 overflow-hidden">
                <?php if (!empty($book['image'])): ?>
                  <img src="<?php echo SWB; ?>images/docs/<?php echo htmlspecialchars($book['image']); ?>" onerror="this.src='<?php echo SWB; ?>images/default/image.png'" alt="<?php echo htmlspecialchars($book['title']); ?>" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                <?php else: ?>
                  <img src="<?php echo SWB; ?>images/default/image.png" alt="<?php echo htmlspecialchars($book['title']); ?>" class="w-full h-full object-cover group-hover:scale-105 transition duration-500">
                <?php endif; ?>
              </div>
              <div class="p-3">
                <div class="font-semibold text-sm line-clamp-2 group-hover:text-red-400"><?php echo htmlspecialchars($book['title']); ?></div>
                <div class="text-xs text-neutral-400 mt-1"><?php echo htmlspecialchars($book['publish_year'] ?? ''); ?></div>
              </div>
            </a>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </div>
  </section>

  <!-- Upcoming Events Section -->
  <section id="agenda" class="py-16 bg-[#0a0a0a]">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
      <div class="flex items-center justify-between mb-10">
        <div>
          <h2 class="font-serif text-3xl font-bold text-white mb-2">Agenda Mendatang</h2>
          <p class="text-neutral-400 m-0">Ikuti berbagai kegiatan literasi, diskusi, dan lokakarya terbuka.</p>
        </div>
        <a href="index.php?p=daftar_event" class="text-sm font-semibold text-red-400 hover:underline no-underline">Daftar Agenda &rarr;</a>
      </div>
      <?php if (!empty($upcomingEvents)): ?>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <?php foreach ($upcomingEvents as $ev): ?>
            <div class="bg-[#111111] rounded-2xl p-6 border border-neutral-800 flex flex-col justify-between hover:shadow-md transition">
              <div>
                <div class="text-xs font-semibold text-red-400 uppercase tracking-wider mb-2">
                  <?php echo date('d M Y, H:i', strtotime($ev['event_date'])); ?> WIB
                </div>
                <h3 class="font-bold text-xl text-white mb-2"><?php echo htmlspecialchars($ev['title']); ?></h3>
                <p class="text-sm text-neutral-400 mb-4"><?php echo htmlspecialchars($ev['description']); ?></p>
              </div>
              <div class="text-xs text-neutral-400 pt-4 border-t border-neutral-800 flex justify-between items-center">
                <span>Lokasi: <?php echo htmlspecialchars($ev['location'] ?? 'Perpustakaan'); ?></span>
                <a href="index.php?p=daftar_event" class="text-red-400 font-semibold no-underline hover:underline">Daftar &rarr;</a>
              </div>
            </div>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </div>
  </section>

  <!-- Feedback Section -->
  <section id="masukan" class="py-16 bg-[#111111]">
    <div class="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 reveal">
      <div class="bg-[#161616] rounded-2xl p-8 shadow-sm border border-neutral-800">
        <h2 class="font-serif text-2xl font-bold text-white mb-2">Saran &amp; Masukan</h2>
        <p class="text-sm text-neutral-400 mb-6">Bantu kami meningkatkan layanan perpustakaan dan komunitas.</p>
        <?php if ($feedbackSuccess): ?>
          <div class="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
            Terima kasih! Masukan Anda telah kami terima.
          </div>
        <?php endif; ?>
        <form method="post" action="index.php#masukan" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-neutral-300 mb-1">Nama *</label>
              <input type="text" name="sender_name" required class="w-full px-4 py-2.5 rounded-lg border border-neutral-700 focus:outline-none focus:border-emerald-600 text-sm">
            </div>
            <div>
              <label class="block text-sm font-medium text-neutral-300 mb-1">Email</label>
              <input type="email" name="sender_email" class="w-full px-4 py-2.5 rounded-lg border border-neutral-700 focus:outline-none focus:border-emerald-600 text-sm">
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-neutral-300 mb-1">Pesan / Masukan *</label>
            <textarea name="message" rows="3" required class="w-full px-4 py-2.5 rounded-lg border border-neutral-700 focus:outline-none focus:border-emerald-600 text-sm"></textarea>
          </div>
          <button type="submit" name="kaliurang_feedback_submit" value="1" class="px-6 py-2.5 rounded-lg bg-red-600 hover:bg-red-700 text-white font-semibold text-sm transition cursor-pointer border-0">
            Kirim Masukan
          </button>
        </form>
      </div>
    </div>
  </section>
</div>

<script>
  document.addEventListener('DOMContentLoaded', function () {
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      els.forEach(el => el.classList.add('visible'));
      return;
    }
    const obs = new IntersectionObserver((entries) => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('visible');
          obs.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    els.forEach(el => obs.observe(el));
  });
</script>

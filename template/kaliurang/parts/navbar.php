<?php
if (!defined('INDEX_AUTH')) {
    die('can not access this file directly');
}
$imgBase = SWB . 'template/kaliurang/assets/images/';
?>
<header class="sticky top-0 z-40 bg-[#0a0a0a]/90 backdrop-blur border-b border-neutral-800 font-sans">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
    <a href="index.php" class="flex items-center gap-3 no-underline text-white">
      <img src="<?php echo $imgBase; ?>logo.png" alt="Logo" class="h-10 w-10 object-contain rounded-lg" onerror="this.style.display='none'">
      <div>
        <div class="font-bold text-lg leading-tight text-white">
          <?php echo htmlspecialchars($sysconf['library_name'] ?? 'Perpustakaan'); ?>
        </div>
        <div class="text-xs text-neutral-400"><?php echo htmlspecialchars($sysconf['library_subname'] ?? 'SLiMS 9 Bulian'); ?></div>
      </div>
    </a>

    <nav class="hidden md:flex items-center gap-5 text-sm font-medium">
      <a href="index.php" class="text-white hover:text-red-500 no-underline transition">Beranda</a>
      <a href="index.php?p=booking_fasilitas" class="text-neutral-300 hover:text-white no-underline transition">Booking Fasilitas</a>
      <a href="index.php?p=daftar_event" class="text-neutral-300 hover:text-white no-underline transition">Agenda</a>
      <a href="index.php?p=artikel" class="text-neutral-300 hover:text-white no-underline transition">Artikel</a>
      <a href="index.php?p=donasi_buku" class="text-neutral-300 hover:text-white no-underline transition">Donasi Buku</a>
      <a href="index.php?p=relawan" class="text-neutral-300 hover:text-white no-underline transition">Relawan</a>
      <a href="index.php?p=visitor" class="text-neutral-300 hover:text-white no-underline transition">Buku Tamu</a>
      <a href="index.php?p=member" class="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 no-underline transition">Area Anggota</a>
    </nav>
  </div>
</header>

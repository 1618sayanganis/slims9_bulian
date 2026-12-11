<?php
if (!defined('INDEX_AUTH')) {
    die('can not access this file directly');
}
$page_title = 'Daftar Relawan';
$success = false;
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['submit_volunteer'])) {
    $name = trim($_POST['full_name'] ?? '');
    $email = trim($_POST['email'] ?? '');
    $phone = trim($_POST['phone'] ?? '');
    $skills = trim($_POST['skills'] ?? '');
    $availability = trim($_POST['availability'] ?? '');
    $motivation = trim($_POST['motivation'] ?? '');

    if ($name === '' || $email === '' || $phone === '') {
        $error = 'Nama, email, dan nomor HP wajib diisi.';
    } else {
        $stmt = $dbs->prepare('INSERT INTO kaliurang_volunteers (full_name, email, phone, skills, availability, motivation) VALUES (?, ?, ?, ?, ?, ?)');
        $stmt->bind_param('ssssss', $name, $email, $phone, $skills, $availability, $motivation);
        $stmt->execute();
        $success = true;
    }
}
?>
<div class="max-w-2xl mx-auto py-8 px-4">
  <h1 class="font-serif text-3xl font-bold text-slate-900 mb-2">Bergabung Sebagai Relawan</h1>
  <p class="text-slate-600 mb-6">Bantu kegiatan literasi, pengelolaan koleksi, dan acara komunitas bersama kami.</p>

  <?php if ($success): ?>
    <div class="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
      Pendaftaran relawan berhasil dikirim! Kami akan menghubungi Anda segera.
    </div>
  <?php elseif ($error !== ''): ?>
    <div class="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"><?php echo htmlspecialchars($error); ?></div>
  <?php endif; ?>

  <form method="post" class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap *</label>
      <input type="text" name="full_name" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Email *</label>
        <input type="email" name="email" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">No. HP / WhatsApp *</label>
        <input type="text" name="phone" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
    </div>
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Keahlian / Minat</label>
      <input type="text" name="skills" placeholder="Contoh: Katalogisasi, Desain, Mengajar Anak, Dokumentasi" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
    </div>
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Ketersediaan Waktu</label>
      <input type="text" name="availability" placeholder="Contoh: Akhir pekan, Selasa & Kamis sore" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
    </div>
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Motivasi</label>
      <textarea name="motivation" rows="3" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"></textarea>
    </div>
    <button type="submit" name="submit_volunteer" value="1" class="px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm border-0 cursor-pointer">
      Daftar Relawan
    </button>
  </form>
</div>

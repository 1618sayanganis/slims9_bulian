<?php
if (!defined('INDEX_AUTH')) {
    die('can not access this file directly');
}
$page_title = 'Donasi Buku';
$success = false;
$error = '';

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['submit_donation'])) {
    $name = trim($_POST['donor_name'] ?? '');
    $email = trim($_POST['donor_email'] ?? '');
    $phone = trim($_POST['donor_phone'] ?? '');
    $title = trim($_POST['book_title'] ?? '');
    $author = trim($_POST['book_author'] ?? '');
    $qty = max(1, (int)($_POST['quantity'] ?? 1));
    $condition = trim($_POST['condition_note'] ?? 'Baik');

    if ($name === '' || $phone === '' || $title === '') {
        $error = 'Nama, nomor HP, dan judul buku wajib diisi.';
    } else {
        $stmt = $dbs->prepare('INSERT INTO kaliurang_book_donations (donor_name, donor_email, donor_phone, book_title, book_author, quantity, condition_note) VALUES (?, ?, ?, ?, ?, ?, ?)');
        $stmt->bind_param('sssssis', $name, $email, $phone, $title, $author, $qty, $condition);
        $stmt->execute();
        $success = true;
    }
}
?>
<div class="max-w-2xl mx-auto py-8 px-4">
  <h1 class="font-serif text-3xl font-bold text-slate-900 mb-2">Donasi Buku</h1>
  <p class="text-slate-600 mb-6">Salurkan buku layak baca Anda untuk memperkaya koleksi perpustakaan.</p>

  <?php if ($success): ?>
    <div class="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
      Terima kasih! Pengajuan donasi buku Anda telah dicatat. Tim kami akan menghubungi Anda.
    </div>
  <?php elseif ($error !== ''): ?>
    <div class="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"><?php echo htmlspecialchars($error); ?></div>
  <?php endif; ?>

  <form method="post" class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Nama Donatur *</label>
        <input type="text" name="donor_name" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">No. HP / WhatsApp *</label>
        <input type="text" name="donor_phone" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
    </div>
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Email</label>
      <input type="email" name="donor_email" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
    </div>
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Judul Buku *</label>
      <input type="text" name="book_title" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Pengarang</label>
        <input type="text" name="book_author" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Jumlah</label>
        <input type="number" name="quantity" value="1" min="1" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Kondisi</label>
        <select name="condition_note" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
          <option value="Baru">Baru</option>
          <option value="Baik" selected>Baik / Layak Baca</option>
          <option value="Cukup">Cukup</option>
        </select>
      </div>
    </div>
    <button type="submit" name="submit_donation" value="1" class="px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm border-0 cursor-pointer">
      Kirim Donasi
    </button>
  </form>
</div>

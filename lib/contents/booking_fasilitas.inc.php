<?php
if (!defined('INDEX_AUTH')) {
    die('can not access this file directly');
}
$page_title = 'Booking Fasilitas';
$success = false;
$error = '';

$facilities = [];
$facRes = $dbs->query('SELECT id, title FROM kaliurang_facilities WHERE is_active = 1 AND is_bookable = 1 ORDER BY title ASC');
if ($facRes) {
    while ($row = $facRes->fetch_assoc()) {
        $facilities[] = $row;
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['submit_booking'])) {
    $facilityId = (int)($_POST['facility_id'] ?? 0);
    $name = trim($_POST['applicant_name'] ?? '');
    $email = trim($_POST['applicant_email'] ?? '');
    $phone = trim($_POST['applicant_phone'] ?? '');
    $date = trim($_POST['booking_date'] ?? '');
    $start = trim($_POST['start_time'] ?? '');
    $end = trim($_POST['end_time'] ?? '');
    $purpose = trim($_POST['purpose'] ?? '');

    if ($facilityId <= 0 || $name === '' || $email === '' || $phone === '' || $date === '' || $start === '' || $end === '') {
        $error = 'Semua kolom bertanda * wajib diisi.';
    } else {
        $stmt = $dbs->prepare('INSERT INTO kaliurang_facility_bookings (facility_id, applicant_name, applicant_email, applicant_phone, booking_date, start_time, end_time, purpose) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
        $stmt->bind_param('isssssss', $facilityId, $name, $email, $phone, $date, $start, $end, $purpose);
        $stmt->execute();
        $success = true;
    }
}
?>
<div class="max-w-2xl mx-auto py-8 px-4">
  <h1 class="font-serif text-3xl font-bold text-slate-900 mb-2">Booking Fasilitas</h1>
  <p class="text-slate-600 mb-6">Ajukan peminjaman ruang diskusi, pendopo, atau studio multimedia.</p>

  <?php if ($success): ?>
    <div class="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
      Pengajuan booking berhasil dikirim! Status saat ini: <strong>Menunggu Persetujuan</strong>.
    </div>
  <?php elseif ($error !== ''): ?>
    <div class="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"><?php echo htmlspecialchars($error); ?></div>
  <?php endif; ?>

  <form method="post" class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Pilih Fasilitas *</label>
      <select name="facility_id" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
        <option value="">-- Pilih Ruangan --</option>
        <?php foreach ($facilities as $fac): ?>
          <option value="<?php echo (int)$fac['id']; ?>"><?php echo htmlspecialchars($fac['title']); ?></option>
        <?php endforeach; ?>
      </select>
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Nama Pemohon *</label>
        <input type="text" name="applicant_name" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">No. HP / WhatsApp *</label>
        <input type="text" name="applicant_phone" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
    </div>
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Email *</label>
      <input type="email" name="applicant_email" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Tanggal *</label>
        <input type="date" name="booking_date" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Jam Mulai *</label>
        <input type="time" name="start_time" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Jam Selesai *</label>
        <input type="time" name="end_time" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
    </div>
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Keperluan</label>
      <textarea name="purpose" rows="3" class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm"></textarea>
    </div>
    <button type="submit" name="submit_booking" value="1" class="px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm border-0 cursor-pointer">
      Ajukan Booking
    </button>
  </form>
</div>

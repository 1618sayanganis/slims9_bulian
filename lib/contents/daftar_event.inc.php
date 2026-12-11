<?php
if (!defined('INDEX_AUTH')) {
    die('can not access this file directly');
}
$page_title = 'Agenda & Pendaftaran Event';
$success = false;
$error = '';

$events = [];
$evRes = $dbs->query('SELECT id, title, description, event_date, location FROM kaliurang_events WHERE is_active = 1 AND event_date >= NOW() ORDER BY event_date ASC');
if ($evRes) {
    while ($row = $evRes->fetch_assoc()) {
        $events[] = $row;
    }
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['submit_event_reg'])) {
    $eventId = (int)($_POST['event_id'] ?? 0);
    $name = trim($_POST['participant_name'] ?? '');
    $email = trim($_POST['participant_email'] ?? '');
    $phone = trim($_POST['participant_phone'] ?? '');

    if ($eventId <= 0 || $name === '' || $email === '' || $phone === '') {
        $error = 'Semua kolom wajib diisi.';
    } else {
        $stmt = $dbs->prepare('INSERT INTO kaliurang_event_registrations (event_id, participant_name, participant_email, participant_phone) VALUES (?, ?, ?, ?)');
        $stmt->bind_param('isss', $eventId, $name, $email, $phone);
        $stmt->execute();
        $success = true;
    }
}
?>
<div class="max-w-3xl mx-auto py-8 px-4">
  <h1 class="font-serif text-3xl font-bold text-slate-900 mb-2">Pendaftaran Agenda &amp; Event</h1>
  <p class="text-slate-600 mb-6">Pilih agenda yang ingin Anda ikuti dan daftarkan diri Anda.</p>

  <?php if ($success): ?>
    <div class="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
      Pendaftaran berhasil! Sampai jumpa di acara.
    </div>
  <?php elseif ($error !== ''): ?>
    <div class="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"><?php echo htmlspecialchars($error); ?></div>
  <?php endif; ?>

  <form method="post" class="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Pilih Agenda *</label>
      <select name="event_id" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
        <option value="">-- Pilih Agenda --</option>
        <?php foreach ($events as $ev): ?>
          <option value="<?php echo (int)$ev['id']; ?>">
            <?php echo htmlspecialchars($ev['title']) . ' (' . date('d M Y', strtotime($ev['event_date'])) . ')'; ?>
          </option>
        <?php endforeach; ?>
      </select>
    </div>
    <div>
      <label class="block text-sm font-medium text-slate-700 mb-1">Nama Lengkap *</label>
      <input type="text" name="participant_name" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
    </div>
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">Email *</label>
        <input type="email" name="participant_email" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
      <div>
        <label class="block text-sm font-medium text-slate-700 mb-1">No. HP / WhatsApp *</label>
        <input type="text" name="participant_phone" required class="w-full px-3 py-2 rounded-lg border border-slate-300 text-sm">
      </div>
    </div>
    <button type="submit" name="submit_event_reg" value="1" class="px-6 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-sm border-0 cursor-pointer">
      Daftar Event
    </button>
  </form>
</div>

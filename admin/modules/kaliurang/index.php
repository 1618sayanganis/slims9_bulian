<?php
/**
 * Kaliurang Admin Module
 */
define('INDEX_AUTH', '1');
require '../../../sysconfig.inc.php';
require IP . 'auth.inc.php';
require SIMBIO . 'simbio_GUI/table/simbio_table.inc.php';

$can_read = utility::havePrivilege('kaliurang', 'r');
if (!$can_read) {
    die('<div class="errorBox">' . __('You are not authorized to view this section') . '</div>');
}

$tab = $_GET['tab'] ?? 'feedback';

// Handle status updates
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['action_type'], $_POST['item_id'])) {
    $id = (int)$_POST['item_id'];
    $status = $_POST['new_status'] ?? '';
    $type = $_POST['action_type'];

    $tableMap = [
        'booking' => ['kaliurang_facility_bookings', ['pending', 'approved', 'rejected', 'cancelled']],
        'donation' => ['kaliurang_book_donations', ['pending', 'received', 'rejected']],
        'volunteer' => ['kaliurang_volunteers', ['pending', 'approved', 'rejected']],
    ];

    if (isset($tableMap[$type]) && in_array($status, $tableMap[$type][1], true)) {
        $tbl = $tableMap[$type][0];
        $stmt = $dbs->prepare("UPDATE {$tbl} SET status = ? WHERE id = ?");
        $stmt->bind_param('si', $status, $id);
        $stmt->execute();
        utility::jsAlert('Status berhasil diperbarui.');
    }
}

// Handle Create Event
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['create_event'])) {
    $title = trim($_POST['title'] ?? '');
    $eventDate = trim($_POST['event_date'] ?? '');
    $location = trim($_POST['location'] ?? '');
    $desc = trim($_POST['description'] ?? '');
    if ($title !== '' && $eventDate !== '') {
        $slug = strtolower(preg_replace('/[^a-zA-Z0-9]+/', '-', $title)) . '-' . time();
        $stmt = $dbs->prepare('INSERT INTO kaliurang_events (slug, title, description, event_date, location) VALUES (?, ?, ?, ?, ?)');
        $stmt->bind_param('sssss', $slug, $title, $desc, $eventDate, $location);
        $stmt->execute();
        utility::jsAlert('Agenda baru berhasil ditambahkan.');
    }
}

// Handle Create Article
if ($_SERVER['REQUEST_METHOD'] === 'POST' && isset($_POST['create_article'])) {
    $title = trim($_POST['title'] ?? '');
    $excerpt = trim($_POST['excerpt'] ?? '');
    $content = trim($_POST['content'] ?? '');
    if ($title !== '' && $content !== '') {
        $slug = strtolower(preg_replace('/[^a-zA-Z0-9]+/', '-', $title)) . '-' . time();
        $author = $_SESSION['realname'] ?? 'Admin';
        $stmt = $dbs->prepare('INSERT INTO kaliurang_articles (slug, title, excerpt, content, author_name) VALUES (?, ?, ?, ?, ?)');
        $stmt->bind_param('sssss', $slug, $title, $excerpt, $content, $author);
        $stmt->execute();
        utility::jsAlert('Artikel baru berhasil dipublikasikan.');
    }
}

?>
<div class="menuBox">
  <div class="menuBoxInner masterFileIcon">
    <div class="per_title">
      <h2><?php echo __('Kaliurang Portal Management'); ?></h2>
    </div>
    <div class="sub_section">
      <div class="btn-group">
        <a href="<?php echo MWB; ?>kaliurang/index.php?tab=feedback" class="btn btn-default <?php echo $tab === 'feedback' ? 'active' : ''; ?>">Masukan</a>
        <a href="<?php echo MWB; ?>kaliurang/index.php?tab=events" class="btn btn-default <?php echo $tab === 'events' ? 'active' : ''; ?>">Agenda &amp; Peserta</a>
        <a href="<?php echo MWB; ?>kaliurang/index.php?tab=articles" class="btn btn-default <?php echo $tab === 'articles' ? 'active' : ''; ?>">Artikel</a>
        <a href="<?php echo MWB; ?>kaliurang/index.php?tab=bookings" class="btn btn-default <?php echo $tab === 'bookings' ? 'active' : ''; ?>">Booking Fasilitas</a>
        <a href="<?php echo MWB; ?>kaliurang/index.php?tab=donations" class="btn btn-default <?php echo $tab === 'donations' ? 'active' : ''; ?>">Donasi Buku</a>
        <a href="<?php echo MWB; ?>kaliurang/index.php?tab=volunteers" class="btn btn-default <?php echo $tab === 'volunteers' ? 'active' : ''; ?>">Relawan</a>
      </div>
    </div>
  </div>
</div>

<div class="container-fluid" style="padding: 15px;">
<?php
if ($tab === 'events') {
    echo '<h4>Tambah Agenda Baru</h4>
    <form method="post" class="well form-inline" style="margin-bottom:20px;">
      <input type="text" name="title" placeholder="Judul Agenda" required class="form-control">
      <input type="datetime-local" name="event_date" required class="form-control">
      <input type="text" name="location" placeholder="Lokasi" class="form-control">
      <input type="text" name="description" placeholder="Deskripsi singkat" class="form-control">
      <button type="submit" name="create_event" value="1" class="btn btn-primary">Tambah</button>
    </form>';
    $res = $dbs->query('SELECT e.*, (SELECT COUNT(*) FROM kaliurang_event_registrations r WHERE r.event_id = e.id) AS reg_count FROM kaliurang_events e ORDER BY e.event_date DESC');
    echo '<h4>Daftar Agenda / Event</h4><table class="table table-bordered table-striped"><thead><tr><th>Judul</th><th>Tanggal</th><th>Lokasi</th><th>Pendaftar</th></tr></thead><tbody>';
    while ($row = $res->fetch_assoc()) {
        echo '<tr><td>' . htmlspecialchars($row['title']) . '</td><td>' . htmlspecialchars($row['event_date']) . '</td><td>' . htmlspecialchars($row['location']) . '</td><td>' . (int)$row['reg_count'] . '</td></tr>';
    }
    echo '</tbody></table>';
} elseif ($tab === 'articles') {
    echo '<h4>Tulis Artikel Baru</h4>
    <form method="post" class="well" style="margin-bottom:20px;">
      <div class="form-group"><input type="text" name="title" placeholder="Judul Artikel" required class="form-control"></div>
      <div class="form-group"><input type="text" name="excerpt" placeholder="Ringkasan singkat" class="form-control"></div>
      <div class="form-group"><textarea name="content" rows="4" placeholder="Isi artikel..." required class="form-control"></textarea></div>
      <button type="submit" name="create_article" value="1" class="btn btn-primary">Publikasikan</button>
    </form>';
    $res = $dbs->query('SELECT * FROM kaliurang_articles ORDER BY published_at DESC');
    echo '<h4>Daftar Artikel</h4><table class="table table-bordered table-striped"><thead><tr><th>Judul</th><th>Penulis</th><th>Tanggal</th></tr></thead><tbody>';
    while ($row = $res->fetch_assoc()) {
        echo '<tr><td>' . htmlspecialchars($row['title']) . '</td><td>' . htmlspecialchars($row['author_name']) . '</td><td>' . htmlspecialchars($row['published_at']) . '</td></tr>';
    }
    echo '</tbody></table>';
} elseif ($tab === 'bookings') {
    $res = $dbs->query('SELECT b.*, f.title AS facility_name FROM kaliurang_facility_bookings b LEFT JOIN kaliurang_facilities f ON b.facility_id = f.id ORDER BY b.created_at DESC');
    echo '<h4>Booking Fasilitas</h4><table class="table table-bordered table-striped"><thead><tr><th>Fasilitas</th><th>Pemohon</th><th>Tanggal &amp; Jam</th><th>Status</th><th>Aksi</th></tr></thead><tbody>';
    while ($row = $res->fetch_assoc()) {
        echo '<tr><td>' . htmlspecialchars($row['facility_name'] ?? '-') . '</td><td>' . htmlspecialchars($row['applicant_name']) . ' (' . htmlspecialchars($row['applicant_phone']) . ')</td><td>' . htmlspecialchars($row['booking_date'] . ' ' . $row['start_time'] . '-' . $row['end_time']) . '</td><td><strong>' . htmlspecialchars($row['status']) . '</strong></td><td>
        <form method="post" style="display:inline"><input type="hidden" name="action_type" value="booking"><input type="hidden" name="item_id" value="' . (int)$row['id'] . '"><button name="new_status" value="approved" class="btn btn-xs btn-success">Setujui</button> <button name="new_status" value="rejected" class="btn btn-xs btn-danger">Tolak</button></form>
        </td></tr>';
    }
    echo '</tbody></table>';
} elseif ($tab === 'donations') {
    $res = $dbs->query('SELECT * FROM kaliurang_book_donations ORDER BY created_at DESC');
    echo '<h4>Donasi Buku</h4><table class="table table-bordered table-striped"><thead><tr><th>Donatur</th><th>Buku</th><th>Jumlah</th><th>Status</th><th>Aksi</th></tr></thead><tbody>';
    while ($row = $res->fetch_assoc()) {
        echo '<tr><td>' . htmlspecialchars($row['donor_name']) . ' (' . htmlspecialchars($row['donor_phone']) . ')</td><td>' . htmlspecialchars($row['book_title']) . '</td><td>' . (int)$row['quantity'] . '</td><td><strong>' . htmlspecialchars($row['status']) . '</strong></td><td>
        <form method="post" style="display:inline"><input type="hidden" name="action_type" value="donation"><input type="hidden" name="item_id" value="' . (int)$row['id'] . '"><button name="new_status" value="received" class="btn btn-xs btn-success">Diterima</button> <button name="new_status" value="rejected" class="btn btn-xs btn-danger">Tolak</button></form>
        </td></tr>';
    }
    echo '</tbody></table>';
} elseif ($tab === 'volunteers') {
    $res = $dbs->query('SELECT * FROM kaliurang_volunteers ORDER BY created_at DESC');
    echo '<h4>Pendaftar Relawan</h4><table class="table table-bordered table-striped"><thead><tr><th>Nama</th><th>Kontak</th><th>Keahlian</th><th>Status</th><th>Aksi</th></tr></thead><tbody>';
    while ($row = $res->fetch_assoc()) {
        echo '<tr><td>' . htmlspecialchars($row['full_name']) . '</td><td>' . htmlspecialchars($row['email'] . ' / ' . $row['phone']) . '</td><td>' . htmlspecialchars($row['skills']) . '</td><td><strong>' . htmlspecialchars($row['status']) . '</strong></td><td>
        <form method="post" style="display:inline"><input type="hidden" name="action_type" value="volunteer"><input type="hidden" name="item_id" value="' . (int)$row['id'] . '"><button name="new_status" value="approved" class="btn btn-xs btn-success">Terima</button> <button name="new_status" value="rejected" class="btn btn-xs btn-danger">Tolak</button></form>
        </td></tr>';
    }
    echo '</tbody></table>';
} else {
    $res = $dbs->query('SELECT * FROM kaliurang_feedback ORDER BY created_at DESC');
    echo '<h4>Saran &amp; Masukan</h4><table class="table table-bordered table-striped"><thead><tr><th>Pengirim</th><th>Email</th><th>Pesan</th><th>Tanggal</th></tr></thead><tbody>';
    while ($row = $res->fetch_assoc()) {
        echo '<tr><td>' . htmlspecialchars($row['sender_name']) . '</td><td>' . htmlspecialchars($row['sender_email']) . '</td><td>' . htmlspecialchars($row['message']) . '</td><td>' . htmlspecialchars($row['created_at']) . '</td></tr>';
    }
    echo '</tbody></table>';
}
?>
</div>

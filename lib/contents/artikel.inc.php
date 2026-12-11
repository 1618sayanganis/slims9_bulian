<?php
if (!defined('INDEX_AUTH')) {
    die('can not access this file directly');
}
$page_title = 'Artikel & Berita';
$slug = trim($_GET['slug'] ?? '');

if ($slug !== '') {
    $stmt = $dbs->prepare('SELECT * FROM kaliurang_articles WHERE slug = ? AND is_published = 1 LIMIT 1');
    $stmt->bind_param('s', $slug);
    $stmt->execute();
    $article = $stmt->get_result()->fetch_assoc();
    if ($article): ?>
      <div class="max-w-3xl mx-auto py-8 px-4">
        <a href="index.php?p=artikel" class="text-sm text-emerald-700 hover:underline">&larr; Kembali ke Daftar Artikel</a>
        <h1 class="font-serif text-3xl font-bold text-slate-900 mt-4 mb-2"><?php echo htmlspecialchars($article['title']); ?></h1>
        <div class="text-xs text-slate-500 mb-6">
          Oleh <?php echo htmlspecialchars($article['author_name']); ?> &middot; <?php echo date('d M Y', strtotime($article['published_at'])); ?>
        </div>
        <?php if (!empty($article['image'])): ?>
          <img src="<?php echo htmlspecialchars($article['image']); ?>" alt="<?php echo htmlspecialchars($article['title']); ?>" class="w-full max-h-96 object-cover rounded-2xl mb-6">
        <?php endif; ?>
        <div class="prose max-w-none text-slate-700 leading-relaxed space-y-4">
          <?php echo preg_replace('/<script\b[^>]*>(.*?)<\/script>/is', '', $article['content']); ?>
        </div>
      </div>
    <?php else: ?>
      <div class="max-w-3xl mx-auto py-8 px-4">
        <p class="text-slate-600">Artikel tidak ditemukan.</p>
        <a href="index.php?p=artikel" class="text-sm text-emerald-700 hover:underline">&larr; Kembali</a>
      </div>
    <?php endif;
} else {
    $res = $dbs->query('SELECT id, slug, title, excerpt, image, author_name, published_at FROM kaliurang_articles WHERE is_published = 1 ORDER BY published_at DESC');
    ?>
    <div class="max-w-5xl mx-auto py-8 px-4">
      <h1 class="font-serif text-3xl font-bold text-slate-900 mb-2">Artikel &amp; Berita</h1>
      <p class="text-slate-600 mb-8">Tulisan, ulasan buku, dan kabar terbaru dari perpustakaan.</p>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <?php if ($res && $res->num_rows > 0): while ($row = $res->fetch_assoc()): ?>
          <a href="index.php?p=artikel&slug=<?php echo urlencode($row['slug']); ?>" class="block bg-white rounded-2xl border border-slate-200 overflow-hidden hover:shadow-md transition no-underline text-slate-800">
            <?php if (!empty($row['image'])): ?>
              <img src="<?php echo htmlspecialchars($row['image']); ?>" alt="<?php echo htmlspecialchars($row['title']); ?>" class="w-full h-48 object-cover">
            <?php endif; ?>
            <div class="p-6">
              <div class="text-xs text-slate-500 mb-2"><?php echo date('d M Y', strtotime($row['published_at'])); ?> &middot; <?php echo htmlspecialchars($row['author_name']); ?></div>
              <h2 class="font-bold text-xl text-slate-900 mb-2"><?php echo htmlspecialchars($row['title']); ?></h2>
              <p class="text-sm text-slate-600 m-0"><?php echo htmlspecialchars($row['excerpt']); ?></p>
            </div>
          </a>
        <?php endwhile; else: ?>
          <p class="text-slate-500">Belum ada artikel yang dipublikasikan.</p>
        <?php endif; ?>
      </div>
    </div>
    <?php
}

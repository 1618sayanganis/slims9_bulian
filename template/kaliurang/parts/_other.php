<?php
if (!defined('INDEX_AUTH')) {
    die('can not access this file directly');
}
?>
<div class="bg-slate-50 min-h-screen pb-12">
    <?php include __DIR__ . '/navbar.php'; ?>
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div class="bg-white rounded-2xl shadow-sm border border-slate-200 p-6">
            <?php echo $main_content; ?>
        </div>
    </div>
</div>

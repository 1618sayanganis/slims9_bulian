<?php
/**
 * Kaliurang Module Submenu
 */
$menu[] = array('Header', __('Kaliurang Portal'));
$menu[] = array(__('Ringkasan & Masukan'), MWB.'kaliurang/index.php', __('Ringkasan & Masukan'));
$menu[] = array(__('Agenda / Event'), MWB.'kaliurang/index.php?tab=events', __('Kelola Agenda & Peserta'));
$menu[] = array(__('Booking Fasilitas'), MWB.'kaliurang/index.php?tab=bookings', __('Kelola Booking Fasilitas'));
$menu[] = array(__('Donasi Buku'), MWB.'kaliurang/index.php?tab=donations', __('Kelola Donasi Buku'));
$menu[] = array(__('Relawan'), MWB.'kaliurang/index.php?tab=volunteers', __('Kelola Pendaftar Relawan'));

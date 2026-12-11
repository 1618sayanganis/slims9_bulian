
# Sistem Reward Anggota Perpustakaan

## Ringkasan

Sistem reward lengkap untuk anggota perpustakaan dengan fitur poin, level, badge, dan leaderboard untuk meningkatkan engagement anggota.

---

## Fitur Utama

### 1. Sistem Poin
Anggota mengumpulkan poin dari berbagai aktivitas:
- **Kehadiran**: Check-in harian ke perpustakaan (+10 poin)
- **Peminjaman**: Pinjam buku (+5 poin), kembalikan tepat waktu (+10 poin bonus)
- **Kontribusi**: Donasi buku (+50 poin per buku), referral anggota baru (+100 poin)
- **Masa Keanggotaan**: Bonus bulanan untuk anggota aktif (+20 poin/bulan)

### 2. Sistem Level/Tier
Berdasarkan total poin yang terkumpul:
| Level | Poin Minimum | Benefit |
|-------|--------------|---------|
| **Bronze** | 0 | Akses dasar perpustakaan |
| **Silver** | 500 | Prioritas booking fasilitas |
| **Gold** | 1500 | Akses event eksklusif |
| **Platinum** | 5000 | All access + merchandise |

### 3. Badge/Lencana
Penghargaan pencapaian khusus:
- **Pembaca Setia**: Pinjam 10 buku
- **Dermawan**: Donasi 5 buku
- **Rajin**: Check-in 30 hari berturut-turut
- **Veteran**: Anggota aktif 1 tahun
- **Influencer**: Referral 5 anggota baru
- **Pecandu Buku**: Pinjam 50 buku
- **First Timer**: Badge untuk anggota baru

### 4. Tampilan
- **Kartu Digital**: Menampilkan level, total poin, dan badge
- **Halaman Reward**: Dashboard lengkap progress, history poin, dan badge
- **Leaderboard**: Ranking anggota dengan poin tertinggi

---

## Implementasi Teknis

### Database Schema

#### 1. Tabel `member_points`
Menyimpan saldo dan total poin anggota:
```text
- id: UUID (primary key)
- member_id: UUID (foreign key -> members)
- total_points: INTEGER (total poin yang pernah didapat)
- current_points: INTEGER (poin yang bisa ditukar)
- level: TEXT (bronze/silver/gold/platinum)
- streak_days: INTEGER (hari berturut-turut check-in)
- last_checkin_date: DATE
- created_at, updated_at: TIMESTAMP
```

#### 2. Tabel `point_transactions`
Log semua transaksi poin:
```text
- id: UUID (primary key)
- member_id: UUID (foreign key -> members)
- points: INTEGER (bisa positif/negatif)
- transaction_type: TEXT (checkin/borrow/return/donate/referral/etc)
- description: TEXT
- reference_id: UUID (optional, link ke tabel terkait)
- created_at: TIMESTAMP
```

#### 3. Tabel `member_badges`
Badge yang dimiliki anggota:
```text
- id: UUID (primary key)
- member_id: UUID (foreign key -> members)
- badge_code: TEXT (kode badge)
- earned_at: TIMESTAMP
```

#### 4. Tabel `badges` (Reference)
Definisi badge yang tersedia:
```text
- id: UUID (primary key)
- code: TEXT (unique)
- name: TEXT
- description: TEXT
- icon: TEXT (lucide icon name)
- requirement_type: TEXT
- requirement_value: INTEGER
- points_reward: INTEGER (bonus poin saat dapat badge)
```

#### 5. Tabel `book_loans` (Untuk peminjaman)
Mencatat peminjaman buku:
```text
- id: UUID (primary key)
- member_id: UUID (foreign key -> members)
- book_id: UUID (foreign key -> books)
- borrowed_at: TIMESTAMP
- due_date: TIMESTAMP
- returned_at: TIMESTAMP (nullable)
- status: TEXT (borrowed/returned/overdue)
```

### Row Level Security (RLS)

1. **member_points**: 
   - Anggota hanya bisa melihat poin sendiri
   - Admin bisa CRUD semua data

2. **point_transactions**:
   - Anggota hanya bisa melihat transaksi sendiri
   - Insert hanya melalui trigger atau admin

3. **member_badges**:
   - Anggota bisa melihat badge sendiri
   - Semua bisa melihat untuk leaderboard

4. **badges**:
   - Public read untuk semua

5. **book_loans**:
   - Anggota bisa melihat peminjaman sendiri
   - Admin/Operator bisa CRUD

### Database Functions & Triggers

1. **add_points(member_id, points, type, description)**
   - Menambah poin ke anggota
   - Auto-update level berdasarkan total poin
   - Cek dan award badge yang sesuai

2. **daily_checkin(member_id)**
   - Menambah poin check-in
   - Update streak jika berturut-turut
   - Award badge "Rajin" jika streak 30 hari

3. **check_and_award_badges(member_id)**
   - Cek semua kriteria badge
   - Award badge baru jika memenuhi syarat

### Komponen Frontend

#### 1. `MemberRewardCard.tsx`
Tampilan ringkas di kartu digital:
- Current level dengan badge warna
- Total poin
- 3 badge terbaru
- Progress bar ke level berikutnya

#### 2. `MemberRewardsPage.tsx`
Halaman lengkap reward:
- Summary card (poin, level, streak)
- Tab: Progress | Badge | History | Leaderboard
- List semua badge (earned & locked)
- History transaksi poin
- Leaderboard top 20

#### 3. `CheckInButton.tsx`
Tombol check-in harian:
- Disabled jika sudah check-in hari ini
- Animasi confetti saat berhasil
- Tampilkan poin yang didapat

#### 4. `LeaderboardSection.tsx`
Ranking anggota:
- Top 10/20 anggota
- Avatar, nama, level, poin
- Highlight posisi user saat ini

### Hooks

1. **useRewards(memberId)**
   - Fetch poin, level, badges, transaksi
   - Mutasi untuk check-in

2. **useLeaderboard()**
   - Fetch ranking anggota

3. **useBookLoans(memberId)**
   - Fetch peminjaman buku
   - Mutasi untuk pinjam/kembalikan

### Admin Features

#### `AdminRewards.tsx`
Halaman admin untuk kelola reward:
- Manual add/deduct poin
- Award badge manual
- Lihat statistik reward sistem
- Konfigurasi nilai poin per aktivitas

---

## Integrasi dengan Fitur Existing

1. **Book Donation**: Saat donasi disetujui, trigger add poin
2. **Member Registration**: Trigger untuk referral bonus
3. **Digital Member Card**: Tampilkan level dan badge

---

## File yang Akan Dibuat/Dimodifikasi

### File Baru:
- `src/components/library/MemberRewardCard.tsx` - Reward info di kartu digital
- `src/components/library/CheckInButton.tsx` - Tombol check-in
- `src/components/library/LeaderboardSection.tsx` - Ranking anggota
- `src/components/library/BadgeGallery.tsx` - Galeri badge
- `src/components/library/PointHistory.tsx` - History transaksi poin
- `src/pages/MemberRewardsPage.tsx` - Halaman reward lengkap
- `src/pages/admin/AdminRewards.tsx` - Admin kelola reward
- `src/hooks/useRewards.ts` - Hook untuk reward system
- `src/hooks/useLeaderboard.ts` - Hook untuk leaderboard
- `src/hooks/useBookLoans.ts` - Hook untuk peminjaman buku

### File yang Dimodifikasi:
- `src/components/library/DigitalMemberCard.tsx` - Tambah reward info
- `src/components/library/MemberSection.tsx` - Tambah tab Rewards
- `src/pages/LibraryPage.tsx` - Tambah tab Rewards
- `src/App.tsx` - Tambah route baru
- `src/pages/admin/AdminDashboard.tsx` - Link ke admin rewards

### Database Migrations:
- Tabel: `member_points`, `point_transactions`, `member_badges`, `badges`, `book_loans`
- Functions: `add_points`, `daily_checkin`, `check_and_award_badges`, `update_member_level`
- Triggers untuk auto-award badge
- RLS policies untuk semua tabel baru
- Seed data untuk badge definitions

---

## Estimasi Pekerjaan

1. **Database setup**: 5 migrasi SQL (tabel, functions, triggers, RLS, seed)
2. **Frontend components**: 6 komponen baru
3. **Hooks & logic**: 3 hooks baru
4. **Integration**: Update 5 file existing
5. **Admin panel**: 1 halaman admin baru

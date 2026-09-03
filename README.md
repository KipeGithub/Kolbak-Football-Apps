# ⚽ KOLBAK APPS — Mini Soccer Management System & Realtime Live Score

> *"Mari olahraga dan hilangkan gundah lara, Jangan serius ini hanya ngesang belaka."*

**KOLBAK APPS** adalah platform manajemen liga mini soccer modern, sistem pencatatan skor langsung (*real-time live score*), manajemen roster tim per-Gameweek, statistik pemain, absensi, serta klasemen liga otomatis.

---

## 🚀 Base Program & Technology Stack (Teknologi Utama)

Aplikasi ini dibangun menggunakan teknologi web modern full-stack berbasis TypeScript:

1. **Core Framework**:
   - **Next.js 16 (App Router + Turbopack)** — Framework React full-stack performa tinggi untuk Server Side Rendering (SSR) & API Routes.
   - **React 19 & TypeScript** — Pemrograman komponen UI modern bertipe ketat (*type-safe*).

2. **Database & ORM**:
   - **Prisma ORM** — Object-Relational Mapping modern untuk pengelolaan skema basis data terisolasi per-Gameweek.
   - **SQLite** — Engine database relasional yang cepat dan ringan.

3. **Styling & Visual Design**:
   - **Tailwind CSS & Custom Design System** — Styling modern berbasis Dark Mode, efek glassmorphism, dan aksen warna Kolbak Yellow.
   - **Lucide React** — Set ikon vektor modern dan responsif.
   - **Leaflet & OpenStreetMap** — Peta interaktif lokasi venue pertandingan dengan fitur pencarian lokasi wilayah Indonesia (*Nominatim/Photon Search Proxy*).

4. **Real-time & Security**:
   - **Server-Sent Events (SSE)** — Event streaming skor langsung secara real-time ke layar penonton tanpa perlu refresh halaman.
   - **JOSE (JWT)** & **HTTP-Only Cookies** — Sistem autentikasi admin yang aman berbasis token terenkripsi.

---

## 📋 Fitur & Menu Aplikasi

Aplikasi memiliki dua area utama: **Public Spectator View** (Penonton Umum) dan **Administrator Panel**.

### 🌐 1. Public Spectator View (Tampilan Penonton Umum)
- 🏠 **Beranda (`/`)**:
  - Banner informasi status **Season & Gameweek Aktif** secara real-time.
  - Ticker notifikasi pertandingan **LIVE** yang sedang berlangsung.
  - Jadwal & Hasil Pertandingan Gameweek Aktif (lengkap dengan nama pencetak gol, assist, jam kickoff, dan lokasi venue).
  - Leaderboard Top Scorer (Pencetak Gol Terbanyak) & Top Assist.
  - Tombol akses cepat ke Formulir Absensi Pertandingan.
- 📅 **Jadwal Pertandingan (`/schedule`)**:
  - Filter jadwal pertandingan berdasarkan Season dan Gameweek.
  - Detail kickoff, skor pertandingan, status (`UPCOMING`, `LIVE`, `FINISHED`), dan lokasi venue.
- 🏆 **Klasemen Liga (`/standings`)**:
  - Tabel peringkat klasemen otomatis berdasarkan statistik Menang (W), Seri (D), Kalah (L), Selisih Gol (SG), dan Poin.
- 👥 **Direktori Pemain (`/players`)**:
  - Pencarian nama pemain, profil individu, serta rekap statistik gol & assist.
- 📜 **Riwayat Pertandingan (`/history`)**:
  - Arsip hasil seluruh pertandingan yang telah selesai dari pekan-pekan sebelumnya.
- 📡 **Live Monitoring Center (`/live`)**:
  - Monitoring pergerakan skor dan gol secara *live real-time streaming*.
- 📝 **Absensi Pertandingan (`/attendance`)**:
  - Informasi presensi pertandingan dan link formulir kehadiran pemain.

---

### 🛡️ 2. Administrator Panel (Menu Manajemen Admin)
- 📊 **Dashboard Admin (`/admin/dashboard`)**:
  - Ringkasan statistik cepat (Total Season, Gameweek Aktif, Total Tim, Pertandingan, dan Pemain).
- 🏆 **Manajemen Season (`/admin/seasons`)**:
  - Tambah, ubah, dan atur Season Aktif / Selesai.
- 📅 **Manajemen Gameweek (`/admin/gameweeks`)**:
  - Kelola pekan pertandingan (Gameweek), tanggal pelaksanaan, status aktif, lokasi venue dengan **Peta Interaktif Leaflet Map**, serta penentuan jumlah pembagian tim per-Gameweek.
- 🛡️ **Manajemen Tim (`/admin/teams`)**:
  - Sinkronisasi tim khusus Gameweek Aktif tanpa duplikasi. Atur nama tim, singkatan (shortName), dan warna jersey tim.
- 👥 **Manajemen Pemain & Roster (`/admin/players`)**:
  - Input susunan pemain baru (Nama Pemain + Tim Tujuan) atau memilih pemain terdaftar dari database.
  - Tombol hapus (X) untuk menghapus keanggotaan pemain dari roster tim Gameweek Aktif.
- 🗓️ **Manajemen Jadwal Pertandingan (`/admin/matches`)**:
  - **Opsi Auto-Generate Fixture**: Pembuatan jadwal otomatis Single Round-Robin antar tim Gameweek Aktif (bebas tanding ulang & bebas laga melawan diri sendiri).
  - **Penguncian Tombol Generate**: Tombol generate otomatis dikunci ketika jadwal sudah dibuat.
  - **Tombol 1-Click Bersihkan Laga**: Tombol instan untuk membersihkan jadwal pertandingan Gameweek jika ingin generate ulang.
- 📻 **Fast Mobile Live Controller (`/admin/live`)**:
  - Panel kontrol skor instan yang terhubung otomatis ke Gameweek Aktif.
  - Tambah pencatatan gol, assist, selesaikan pertandingan, atau buka kembali pertandingan untuk pengeditan.
- 📋 **Setting Absensi (`/admin/attendance`)**:
  - Pengaturan link formulir absensi Google Form/External Form.

---

## 🛠️ Panduan Instalasi & Menjalankan Lokal

```bash
# 1. Clone repository
git clone https://github.com/KipeGithub/Kolbal-Football-Apps.git
cd Kolbal-Football-Apps

# 2. Install dependensi
npm install

# 3. Setup Database Prisma
npx prisma db push

# 4. Jalankan Server Pengembang (Development Server)
npm run dev
```

Akses di browser:
- **Public Spectator View**: `http://localhost:3000`
- **Admin Panel**: `http://localhost:3000/admin/login` (Username: `admin`, Password: `admin123`)

---

## 📄 Lisensi & Pengembang

Dikembangkan untuk **KOLBAK APPS - Mini Soccer Management System**.
`© 2026 KOLBAK APPS. All rights reserved.`

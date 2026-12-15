# PinjamLab

Web peminjaman lab komputer untuk mahasiswa Fakultas Ilmu Komputer (FILKOM) Universitas Brawijaya.

Saat ini peminjam harus datang ke lab, memindai barcode, lalu mengisi formulir di tempat. PinjamLab memindahkan pengajuan ke web: mahasiswa melihat sesi kosong dan mengajukan dari mana saja, admin lab meninjau dan menyetujui, sedangkan penukaran KTM dengan kartu akses tetap dilakukan langsung di lab pada hari-H.

> Proyek portofolio, bukan sistem resmi kampus.

## Fitur

**Sudah jadi**

- Landing page: kalkulator H-7 hari kerja, alur 6 langkah, katalog lab, aturan, dan FAQ. Angka aturan dibaca langsung dari Pengaturan.
- Login dengan **NIM + password**, wajib ganti password saat login pertama, tanpa halaman daftar.
- Peran **mahasiswa** dan **admin**; akun nonaktif langsung keluar dari sesinya.
- **Impor data mahasiswa** dari `.csv` (koma atau titik koma) dan `.xlsx`: buat atau perbarui per NIM, baris gagal dilaporkan beserta alasannya, password acak bisa diunduh satu kali.
- **Pengaturan** angka aturan peminjaman (H-7 hari kerja, 30 hari kalender, 2 pengajuan aktif, 3 sesi berurutan, blokir 14/30 hari, surat BEM 5 MB, hari operasional).
- **Lab dan sesi**: 4 sesi tetap yang jamnya bisa diubah tanpa tumpang tindih; lab punya kapasitas dan hari operasional sendiri.
- **Kalender akademik**: jadwal rutin mingguan per semester, penutupan lab per tanggal, dan hari libur.
- Layanan **HariKerja**: menghitung tanggal pemakaian paling cepat (hari kerja, tanpa libur) dan paling jauh.
- **Jadwal Lab** untuk mahasiswa: status setiap sesi per minggu (Kosong, Diajukan, Dipinjam, Terpakai, Ditutup) tanpa menampilkan siapa peminjamnya.
- **Pengajuan peminjaman**: pilih 1–3 sesi berurutan langsung di jadwal, isi keperluan, anggota (NIM), dan surat BEM. Sesi terkunci saat itu juga; kiriman bersamaan untuk sesi yang sama hanya satu yang berhasil. Surat disimpan privat dan hanya bisa diunduh admin dan pengajunya.
- **Alur persetujuan**: admin wajib Tinjau dulu, lalu Setujui atau Tolak (dengan alasan). Mahasiswa memantau status di halaman Pengajuan Saya dan bisa membatalkan selama masih Menunggu. Pengajuan yang belum diputuskan otomatis Kedaluwarsa tepat saat sesi pertamanya dimulai (WIB), lewat penjadwal Laravel.
- **Pembatalan dan sanksi**: pembatalan setelah disetujui memakai form alasan dengan seluruh anggota sebagai penanggung jawab; setelah admin mengonfirmasi, pengaju dan anggota diblokir 14 hari (admin boleh membebaskan untuk alasan darurat). Blokir bertumpuk memakai tanggal berakhir paling lambat, tercatat di riwayat, dan bisa dicabut admin dengan catatan.
- **Hari-H**: halaman Peminjaman Hari Ini untuk menandai Selesai (kartu akses kembali) atau Tidak Hadir (setelah sesi terakhir berakhir, semua anggota diblokir 30 hari), plus daftar yang belum ditandai. Admin bisa membatalkan peminjaman tanpa sanksi (lab rusak/bentrok), dan saat menyimpan jadwal rutin, penutupan, atau hari libur, peminjaman aktif yang tertimpa langsung ditampilkan.
- **Notifikasi di dalam web** (notifikasi database Laravel): pengaju diberi tahu saat pengajuannya Disetujui, Ditolak, Kedaluwarsa, atau Dibatalkan; mahasiswa diberi tahu saat diblokir (beserta tanggal berakhirnya) dan saat blokir dicabut; admin diberi tahu ada pengajuan baru dan pembatalan baru. Lonceng dengan jumlah belum dibaca ada di navbar mahasiswa, bottom nav HP, dan header admin.
- **Beranda**: mahasiswa melihat pengajuan aktif (sebagai pengaju maupun anggota), sisa kuota pengajuan, tanggal paling cepat bisa meminjam, dan banner blokir beserta tanggal berakhir dan alasannya. Admin melihat jumlah pengajuan Menunggu, pembatalan masuk, peminjaman hari ini, dan daftar pengajuan terlama yang perlu ditindak.

## Teknologi

- Laravel 13 + Inertia + React 19 + TypeScript + Tailwind CSS 4
- Laravel Fortify (login berbasis session)
- MariaDB / MySQL
- Pest untuk pengujian
- OpenSpout untuk membaca `.csv` dan `.xlsx`
- Ilustrasi 3D dirender dari model Blender buatan sendiri

## Menjalankan di komputer sendiri

Kebutuhan: PHP 8.3+, Composer, Node.js 20+, dan MariaDB/MySQL (misalnya dari XAMPP).

```bash
git clone <url-repo-ini> PinjamLab
cd PinjamLab
composer install
npm install
cp .env.example .env
php artisan key:generate
```

Buat database `pinjamlab` (dan `pinjamlab_test` untuk pengujian), lalu isi `DB_USERNAME` dan `DB_PASSWORD` di `.env`.

```bash
php artisan migrate --seed
composer run dev
```

Buka alamat yang ditampilkan `composer run dev`.

Kedaluwarsa otomatis memakai penjadwal Laravel. Di komputer sendiri jalankan `php artisan schedule:work`; di server pasang cron `* * * * * php artisan schedule:run`.

### Akun admin awal

Seeder membuat satu akun admin dari nilai `ADMIN_NIM` dan `ADMIN_PASSWORD` di `.env`. Password ini wajib diganti saat login pertama. Akun mahasiswa dibuat lewat menu **Mahasiswa → Impor Data**.

## Pengujian

Tes berjalan di database MariaDB `pinjamlab_test`, jadi server database harus menyala.

```bash
php artisan test
```

Tes unit TypeScript untuk fungsi di `resources/js/lib` dijalankan terpisah dan tidak butuh database:

```bash
npm run test
```

Dokumentasi teknis per fitur ada di folder [`docs/`](docs/README.md). Riwayat perubahan ada di [CHANGELOG.md](CHANGELOG.md).

## Struktur penting

| Lokasi                       | Isi                                                                                                             |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `app/Services`               | Aturan bisnis: Pengaturan, HariKerja, KetersediaanSesi, PengajuanPeminjaman, AlurStatus, Sanksi, ImporMahasiswa |
| `app/Http/Controllers/Admin` | Halaman admin                                                                                                   |
| `app/Http/Middleware`        | Peran, akun aktif, wajib ganti password                                                                         |
| `resources/js/pages`         | Halaman React (landing, auth, admin)                                                                            |
| `tests/Feature`              | Tes per fitur                                                                                                   |

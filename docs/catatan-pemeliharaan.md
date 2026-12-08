# Catatan pemeliharaan

Area pemeriksaan berkala untuk memastikan kode, konfigurasi, dan dokumentasi PinjamLab tetap selaras:

- **Autentikasi & akses:** login NIM (mahasiswa dan admin), pemisahan peran/middleware, perlindungan CSRF, validasi input, dan otorisasi unduh surat BEM.
- **Data master & jadwal:** lab, kapasitas, jam sesi, jadwal rutin, kalender akademik/hari libur, status sesi, dan tampilan data asli di landing page.
- **Alur peminjaman & sanksi:** batas pengajuan aktif, perhitungan hari kerja, kunci sesi anti-bentrok, surat BEM, transisi status, kedaluwarsa otomatis, hari-H, notifikasi web, impor CSV mahasiswa, blokir, dan pengaturan admin.
- **Antarmuka & aksesibilitas:** sistem desain, konsistensi warna status, tata letak responsif (HP/tablet/desktop), kontras warna, label form, dan navigasi keyboard.
- **Dokumentasi & kualitas kode:** kesesuaian `docs/` (route, skema database, layanan, `.env.example`, deploy, masalah umum, glosarium, di luar cakupan), `CHANGELOG.md`, konvensi commit, serta kelulusan `composer ci:check` (Pest, PHPStan, Pint, dan formatter frontend).

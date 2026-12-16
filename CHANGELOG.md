# Catatan perubahan

## 2026-12-16

- Tes isi pesan setiap notifikasi, cara impor membaca file, data yang dibagikan ke semua halaman, info blokir, dan bentrok saat menyimpan hari libur atau jadwal rutin.
- Perhitungan tahapan di Detail Pengajuan dipindah ke `tahapanPengajuan()` di `resources/js/lib/peminjaman.ts`, lengkap dengan tes untuk setiap status.
- Dokumentasi cara file impor dibaca, isi pesan notifikasi, dan tahapan pengajuan.

## 2026-12-15

- Tes unit TypeScript dengan Vitest untuk fungsi di `resources/js/lib`, dijalankan lewat `npm run test` dan ikut di `composer ci:check`.
- Halaman Jadwal Lab, form pengajuan, dan Kalender memakai fungsi format jam dan tanggal bersama, tidak lagi menyalin sendiri.
- `geserMinggu` dipindah ke `resources/js/lib/hari-kerja.ts` supaya bisa diuji.

## 2026-12-12

- Tes tambahan untuk Jadwal Lab, daftar pengajuan admin, Hari-H, pembatalan, jam sesi, pengaturan, kelola mahasiswa, beranda, notifikasi, dan pembatasan percobaan.
- Dokumentasi pola penulisan tes, perilaku halaman notifikasi, dan aturan mengubah jam sesi.

## 2026-12-10

- Tes kasus tepi untuk alur status, kedaluwarsa, pembatalan admin, surat BEM, blokir, hari kerja, dan impor.
- Perbaikan dokumentasi arah geser batas H-7 saat ada hari libur.

## 2026-12-07

- Landing page terhubung langsung ke data lab aktif, ringkasan jam sesi, dan daftar hari libur di database (kalkulator H-7 ikut melewati hari libur).
- Penguatan validasi pengaturan admin (`batas_hari_kerja <= batas_hari_kalender`, batas ukuran surat maksimal 20 MB) dan pembersihan alias middleware tak terpakai.
- Perbaikan tata letak responsif HP/tablet (navbar landing page, chip profil mahasiswa, tab filter pengajuan, kartu KPI beranda admin) serta peningkatan aksesibilitas WCAG 2.2 AA (kontras status, fokus keyboard, label form, ARIA, dan skip link).

## 2026-12-06

- Bagian Jadwal Terdekat di Beranda mahasiswa.
- Tampilan status Akun Diblokir di Jadwal Lab dan pengalihan akses langsung ke `/pengajuan/buat` saat diblokir.
- Tata letak Jadwal Lab khusus HP (pemilih hari dan daftar sesi vertikal) serta penyatuan logika pemilihan sel sesi.
- Pesan validasi dan autentikasi Laravel berbahasa Indonesia (`lang/id`, `APP_LOCALE=id`).
- Penentuan urutan notifikasi yang konsisten saat `created_at` sama persis lewat kolom `notifications.urutan`.
- Penyelarasan seluruh dokumentasi di `docs/` dengan kode sumber dan penambahan contoh file impor mahasiswa (`docs/contoh-mahasiswa.csv`).

## 2026-12-04

- Notifikasi di dalam web, beranda mahasiswa dan admin.
- Hari-H (Selesai, Tidak Hadir) dan pembatalan oleh admin tanpa sanksi.
- Pembatalan setelah disetujui dan sanksi blokir.
- Alur persetujuan dan kedaluwarsa otomatis.
- Perbaikan: batas pengajuan aktif untuk kiriman bersamaan; cabut blokir tetap tersimpan.
- Dokumentasi per fitur di `docs/`.

## 2026-12-03

- Login dengan NIM, peran, dan wajib ganti password.
- Pengaturan, impor mahasiswa, lab dan sesi.
- Jadwal rutin, penutupan lab, hari libur, dan perhitungan hari kerja.
- Status sesi, Jadwal Lab, dan pengajuan peminjaman dengan kunci sesi.
- Tema PinjamLab dan halaman admin mengikuti desain Stitch.
- Tes di MariaDB dan CI di GitHub Actions.

## 2026-12-02

- Proyek dimulai dari starter kit React Laravel.
- Landing page dengan cerita 6 langkah.

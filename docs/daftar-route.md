# Daftar route

Route utama ada di `routes/web.php` (memuat `routes/settings.php` untuk pengaturan akun, ditambah route autentikasi bawaan Fortify). Daftar lengkap: `php artisan route:list`.

## Publik

| Metode   | URL      | Fungsi           |
| -------- | -------- | ---------------- |
| GET      | `/`      | Landing page     |
| GET/POST | `/login` | Masuk dengan NIM |

## Umum (login)

| Metode    | URL                                               | Fungsi                               |
| --------- | ------------------------------------------------- | ------------------------------------ |
| GET       | `/dashboard`                                      | Beranda sesuai peran                 |
| GET       | `/notifikasi`                                     | Daftar notifikasi                    |
| POST      | `/notifikasi/{id}/baca`, `/notifikasi/baca-semua` | Tandai dibaca                        |
| GET/PUT   | `/ganti-password`                                 | Ganti password wajib                 |
| GET       | `/pengajuan/{peminjaman}/surat`                   | Unduh surat BEM (admin atau pengaju) |
| GET/PATCH | `/settings/profile`                               | Profil akun                          |
| GET/PUT   | `/settings/security`, `/settings/password`        | Keamanan dan ubah password           |
| POST      | `/logout`                                         | Keluar sesi                          |

## Mahasiswa

| Metode | URL                                         | Fungsi                              |
| ------ | ------------------------------------------- | ----------------------------------- |
| GET    | `/jadwal`                                   | Jadwal Lab                          |
| GET    | `/pengajuan/buat`                           | Form pengajuan                      |
| POST   | `/pengajuan`                                | Kirim pengajuan                     |
| GET    | `/pengajuan`, `/pengajuan/{peminjaman}`     | Pengajuan Saya dan detailnya        |
| POST   | `/pengajuan/{peminjaman}/batal`             | Batal saat Menunggu                 |
| POST   | `/pengajuan/{peminjaman}/ajukan-pembatalan` | Ajukan pembatalan setelah Disetujui |

## Admin (`/admin`)

| URL                        | Fungsi                                              |
| -------------------------- | --------------------------------------------------- |
| `pengajuan`                | Daftar, detail, Tinjau, Setujui, Tolak, Batalkan    |
| `hari-ini`                 | Peminjaman Hari Ini: Selesai, Tidak Hadir           |
| `pembatalan`               | Konfirmasi pembatalan                               |
| `mahasiswa`                | Impor, aktif/nonaktif, cabut blokir, reset password |
| `lab`, `sesi`              | Kelola lab dan jam sesi                             |
| `jadwal-rutin`, `kalender` | Jadwal rutin, penutupan lab, hari libur             |
| `pengaturan`               | Angka aturan                                        |

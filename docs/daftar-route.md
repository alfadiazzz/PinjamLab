# Daftar route

Semua route ada di `routes/web.php`. Daftar lengkap: `php artisan route:list`.

## Umum (login)

| Metode  | URL                                               | Fungsi                               |
| ------- | ------------------------------------------------- | ------------------------------------ |
| GET     | `/`                                               | Landing page                         |
| GET     | `/dashboard`                                      | Beranda sesuai peran                 |
| GET     | `/notifikasi`                                     | Daftar notifikasi                    |
| POST    | `/notifikasi/{id}/baca`, `/notifikasi/baca-semua` | Tandai dibaca                        |
| GET/PUT | `/ganti-password`                                 | Ganti password wajib                 |
| GET     | `/pengajuan/{id}/surat`                           | Unduh surat BEM (admin atau pengaju) |

## Mahasiswa

| Metode | URL                                 | Fungsi                              |
| ------ | ----------------------------------- | ----------------------------------- |
| GET    | `/jadwal`                           | Jadwal Lab                          |
| GET    | `/pengajuan/buat`                   | Form pengajuan                      |
| POST   | `/pengajuan`                        | Kirim pengajuan                     |
| GET    | `/pengajuan`, `/pengajuan/{id}`     | Pengajuan Saya dan detailnya        |
| POST   | `/pengajuan/{id}/batal`             | Batal saat Menunggu                 |
| POST   | `/pengajuan/{id}/ajukan-pembatalan` | Ajukan pembatalan setelah Disetujui |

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

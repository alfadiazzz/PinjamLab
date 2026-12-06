# Peran dan akses

Kolom `users.peran` berisi salah satu nilai enum `App\Enums\Peran`: `mahasiswa` atau `admin`.

## Middleware

| Middleware             | Kelas                | Fungsi                                                                                         |
| ---------------------- | -------------------- | ---------------------------------------------------------------------------------------------- |
| `mahasiswa`            | `HanyaMahasiswa`     | Hanya peran mahasiswa                                                                          |
| `admin`                | `HanyaAdmin`         | Hanya peran admin                                                                              |
| — (grup `web`)         | `AkunAktif`          | Akun dengan `aktif = false` langsung dikeluarkan dari sesinya                                  |
| `wajib.ganti.password` | `WajibGantiPassword` | Terpasang di grup `web`; mengarahkan ke `/ganti-password` selama `wajib_ganti_password = true` |

## Pembagian halaman

- **Semua yang login:** Beranda (`/dashboard`), Notifikasi (`/notifikasi`), Ganti Password (`/ganti-password`), Pengaturan Akun (`/settings/profile`, `/settings/security`).
- **Mahasiswa:** Jadwal Lab (`/jadwal`), buat dan pantau pengajuan (`/pengajuan`).
- **Admin** (prefix `/admin`): pengajuan, pembatalan, Peminjaman Hari Ini, mahasiswa, lab, sesi, jadwal rutin, kalender, pengaturan.
- **Surat BEM** (`/pengajuan/{peminjaman}/surat`): butuh login; izinnya dicek di controller (admin atau pengajunya).

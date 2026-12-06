# Dokumentasi PinjamLab

Catatan teknis per fitur. Ringkasan proyek dan cara menjalankan ada di [README utama](../README.md).

| Dokumen                                      | Isi                                                |
| -------------------------------------------- | -------------------------------------------------- |
| [peran-dan-akses.md](peran-dan-akses.md)     | Peran, middleware, dan halaman yang bisa dibuka    |
| [autentikasi.md](autentikasi.md)             | Login NIM, ganti password wajib, akun nonaktif     |
| [impor-mahasiswa.md](impor-mahasiswa.md)     | Format file impor dan aturan validasinya           |
| [pengaturan.md](pengaturan.md)               | Angka aturan yang bisa diubah admin                |
| [lab-dan-sesi.md](lab-dan-sesi.md)           | Lab, kapasitas, dan 4 sesi tetap                   |
| [kalender-akademik.md](kalender-akademik.md) | Jadwal rutin, penutupan lab, hari libur            |
| [hari-kerja.md](hari-kerja.md)               | Cara menghitung H-7 hari kerja                     |
| [status-sesi.md](status-sesi.md)             | Lima status sesi di Jadwal Lab                     |
| [aturan-pengajuan.md](aturan-pengajuan.md)   | Syarat pengajuan peminjaman                        |
| [kunci-sesi.md](kunci-sesi.md)               | Siapa cepat dia dapat lewat tabel `kunci_sesi`     |
| [surat-bem.md](surat-bem.md)                 | Penyimpanan dan akses surat BEM                    |
| [alur-status.md](alur-status.md)             | Sembilan status pengajuan dan transisinya          |
| [kedaluwarsa.md](kedaluwarsa.md)             | Penjadwal yang mengubah pengajuan jadi Kedaluwarsa |
| [sanksi-blokir.md](sanksi-blokir.md)         | Blokir 14/30 hari dan pencabutannya                |
| [hari-h.md](hari-h.md)                       | Halaman Peminjaman Hari Ini                        |
| [notifikasi.md](notifikasi.md)               | Notifikasi di dalam web                            |
| [struktur-database.md](struktur-database.md) | Tabel dan kolom penting                            |
| [glosarium.md](glosarium.md)                 | Istilah yang dipakai di kode dan antarmuka         |

## Panduan

| Dokumen                                      | Isi                                  |
| -------------------------------------------- | ------------------------------------ |
| [alur-mahasiswa.md](alur-mahasiswa.md)       | Langkah meminjam dari sisi mahasiswa |
| [alur-admin.md](alur-admin.md)               | Tugas admin per semester dan harian  |
| [halaman-mahasiswa.md](halaman-mahasiswa.md) | Halaman mahasiswa                    |
| [halaman-admin.md](halaman-admin.md)         | Halaman admin                        |
| [landing-page.md](landing-page.md)           | Struktur landing page                |
| [sistem-desain.md](sistem-desain.md)         | Warna, font, dan bentuk              |
| [warna-status.md](warna-status.md)           | Warna setiap status                  |

## Pengembangan

| Dokumen                                          | Isi                             |
| ------------------------------------------------ | ------------------------------- |
| [variabel-lingkungan.md](variabel-lingkungan.md) | Isi `.env`                      |
| [layanan.md](layanan.md)                         | Kelas layanan di `app/Services` |
| [daftar-route.md](daftar-route.md)               | Route per peran                 |
| [pengujian.md](pengujian.md)                     | Menjalankan tes                 |
| [kualitas-kode.md](kualitas-kode.md)             | Pint, PHPStan, format, dan CI   |
| [konvensi-commit.md](konvensi-commit.md)         | Awalan pesan commit             |
| [keamanan.md](keamanan.md)                       | Catatan keamanan                |
| [masalah-umum.md](masalah-umum.md)               | Masalah umum dan solusinya      |
| [deploy.md](deploy.md)                           | Memasang di server              |
| [di-luar-cakupan.md](di-luar-cakupan.md)         | Fitur yang belum dibangun       |
| [../CHANGELOG.md](../CHANGELOG.md)               | Catatan perubahan               |

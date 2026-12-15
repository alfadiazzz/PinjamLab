# Masalah umum

| Gejala                                         | Penyebab                                     | Solusi                                                                             |
| ---------------------------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------- |
| Tes gagal tersambung ke database               | MariaDB mati atau `pinjamlab_test` belum ada | Nyalakan MariaDB di XAMPP, buat database `pinjamlab_test`                          |
| Pengajuan tidak pernah Kedaluwarsa             | Penjadwal tidak berjalan                     | Jalankan `php artisan schedule:work` atau pasang cron                              |
| Unduh password acak kosong                     | Sudah pernah diunduh, atau lewat 1 jam       | Reset password mahasiswa dari halaman Mahasiswa                                    |
| Login admin awal gagal                         | Seeder belum dijalankan                      | `php artisan migrate --seed`                                                       |
| Selalu diarahkan ke Ganti Password             | Akun masih `wajib_ganti_password`            | Ganti password dulu                                                                |
| CI gagal di `npm run check`                    | Format Markdown/TS belum rapi                | `npm run check:fix`, lalu commit lagi                                              |
| Surat BEM ditolak                              | Bukan PDF/JPG/PNG atau melebihi batas ukuran | Periksa batas di Pengaturan (default 5 MB)                                         |
| `composer ci:check` berhenti di `npm run test` | Ada tes TypeScript yang gagal                | Jalankan `npm run test` untuk melihat tes yang gagal beserta nilai yang diharapkan |

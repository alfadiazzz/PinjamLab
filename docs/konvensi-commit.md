# Konvensi commit

Pesan commit memakai awalan berikut, diikuti ringkasan singkat dalam Bahasa Indonesia:

| Awalan    | Untuk                                 |
| --------- | ------------------------------------- |
| `feat:`   | Fitur baru                            |
| `fix:`    | Perbaikan bug                         |
| `test:`   | Tes atau pengaturan tes               |
| `docs:`   | Dokumentasi                           |
| `style:`  | Format, tanpa mengubah perilaku       |
| `chore:`  | Pemeliharaan, dependensi, konfigurasi |
| `ci:`     | GitHub Actions                        |
| `revert:` | Membatalkan commit sebelumnya         |

Contoh: `feat: notifikasi di dalam web`, `fix: kunci batas pengajuan aktif untuk kiriman bersamaan`.

Sebelum commit, jalankan `composer ci:check` (atau minimal `npm run check:fix` dan `php artisan test`).

# Variabel lingkungan

Salin `.env.example` ke `.env`, lalu sesuaikan nilai di bawah. Sisanya bisa dibiarkan default.

| Variabel                      | Default                | Keterangan                                            |
| ----------------------------- | ---------------------- | ----------------------------------------------------- |
| `APP_LOCALE`                  | `id`                   | Bahasa Indonesia untuk pesan validasi dan autentikasi |
| `DB_CONNECTION`               | `mariadb`              | MariaDB/MySQL, misalnya dari XAMPP                    |
| `DB_DATABASE`                 | `pinjamlab`            | Buat databasenya dulu                                 |
| `DB_USERNAME` / `DB_PASSWORD` | `root` / kosong        | Sesuaikan dengan server database                      |
| `SESSION_DRIVER`              | `database`             | Sesi login disimpan di tabel `sessions`               |
| `CACHE_STORE`                 | `database`             | Dipakai juga untuk daftar password acak hasil impor   |
| `FILESYSTEM_DISK`             | `local`                | Disk privat untuk surat BEM                           |
| `ADMIN_NIM`                   | `admin`                | NIM akun admin awal dari seeder                       |
| `ADMIN_NAMA`                  | `Admin Lab`            | Nama akun admin awal                                  |
| `ADMIN_EMAIL`                 | `admin@pinjamlab.test` | Email akun admin awal                                 |
| `ADMIN_PASSWORD`              | `password`             | Wajib diganti saat login pertama                      |

Tes memakai database terpisah `pinjamlab_test` yang diatur di `phpunit.xml`, bukan di `.env`.

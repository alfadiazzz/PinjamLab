# Autentikasi

Login memakai Laravel Fortify berbasis session, dengan **NIM** sebagai username.

- **Tidak ada halaman daftar.** Akun mahasiswa dibuat admin lewat impor; akun admin pertama dibuat seeder dari `ADMIN_NIM` dan `ADMIN_PASSWORD` di `.env`.
- **Ganti password wajib.** Akun baru punya `wajib_ganti_password = true`. Selama itu, middleware `WajibGantiPassword` hanya mengizinkan halaman `/ganti-password` dan keluar (`logout`). Form ini dibatasi 6 percobaan per menit.
- **Akun nonaktif.** Admin bisa menonaktifkan mahasiswa. Middleware `AkunAktif` mengeluarkan akun itu dari sesi yang sedang berjalan, bukan hanya saat login berikutnya.
- **Reset password** dilakukan admin dari halaman Mahasiswa; setelahnya mahasiswa kembali wajib mengganti password.

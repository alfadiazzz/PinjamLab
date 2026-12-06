# Catatan keamanan

- **Aturan di server.** Semua syarat pengajuan dan transisi status dicek di kelas layanan; validasi di React hanya untuk kenyamanan.
- **Peran.** Route admin dan mahasiswa dipisah dengan middleware `admin` dan `mahasiswa`.
- **Akun nonaktif** langsung dikeluarkan dari sesinya oleh middleware `AkunAktif`.
- **Pembatasan percobaan.** Login: 5 kali per menit. Ganti password: 6 kali per menit. Kirim pengajuan: 10 kali per menit.
- **Surat BEM** di disk privat dan hanya bisa diunduh admin dan pengajunya.
- **Password hasil impor** disimpan terenkripsi di cache, berlaku 1 jam, dan dihapus begitu diunduh.
- **Privasi.** Jadwal Lab tidak pernah menampilkan nama peminjam.
- **Kiriman bersamaan** ditangani indeks unik di database (`kunci_sesi`), bukan pengecekan di aplikasi.

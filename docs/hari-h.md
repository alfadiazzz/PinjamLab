# Hari-H

Pengambilan kunci tetap manual: mahasiswa menukar KTM dengan kartu akses di lab.

Admin memakai halaman **Peminjaman Hari Ini** (`/admin/hari-ini`) yang berisi peminjaman Disetujui untuk tanggal hari ini:

- **Selesai:** kartu akses sudah dikembalikan. Mengisi `selesai_pada`.
- **Tidak Hadir:** baru bisa ditandai setelah sesi terakhir berakhir. Mengisi `tidak_hadir_pada` dan memblokir semua anggota 30 hari.
- **Belum ditandai:** daftar peminjaman Disetujui dari hari-hari sebelumnya yang belum diberi salah satu tanda di atas.

Admin juga bisa **membatalkan** peminjaman Disetujui tanpa sanksi (`dibatalkan_oleh_admin = true`), misalnya karena lab rusak atau bentrok dengan jadwal baru.

## Urutan dan akses

- Peminjaman hari ini diurutkan menurut jam mulai sesi pertamanya; daftar **Belum ditandai** diurutkan menurut tanggal.
- Waktu menandai tercatat di `selesai_pada` atau `tidak_hadir_pada`.
- Halaman ini dan tombolnya hanya untuk admin; mahasiswa mendapat 403.

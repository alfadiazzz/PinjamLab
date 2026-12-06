# Aturan pengajuan peminjaman

Ditegakkan di server oleh `App\Services\PengajuanPeminjaman`.

Satu pengajuan = **1 lab, 1 tanggal, 1–3 sesi berurutan**, ditambah keperluan, daftar anggota (NIM), dan surat BEM.

## Syarat

1. Tanggal di antara paling cepat (H-7 hari kerja) dan paling jauh (30 hari kalender). Lihat [hari-kerja.md](hari-kerja.md).
2. Semua sesi berstatus Kosong dan berurutan.
3. Anggota adalah NIM terdaftar dan aktif. Pengaju otomatis ikut. Jumlah anggota ≤ kapasitas lab.
4. Pengaju punya kurang dari 2 pengajuan aktif (Menunggu, Ditinjau, Disetujui). Hanya dihitung sebagai pengaju, bukan sebagai anggota.
5. Pengaju dan anggota tidak sedang diblokir atau nonaktif.
6. Pengaju dan anggota tidak ada di pengajuan lain yang masih mengunci sesi (Menunggu, Ditinjau, Disetujui, atau Pembatalan diajukan) pada tanggal dan sesi yang sama.
7. Surat BEM wajib. Lihat [surat-bem.md](surat-bem.md).

Kiriman form dibatasi 10 kali per menit per pengguna.

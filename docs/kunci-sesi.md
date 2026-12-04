# Siapa cepat dia dapat

Tabel `kunci_sesi` punya indeks unik `(lab_id, tanggal, sesi_id)`. Saat pengajuan dikirim, satu baris dibuat untuk setiap sesi yang dipilih, di dalam transaksi yang sama dengan pembuatan pengajuan.

Kalau dua mahasiswa mengirim sesi yang sama hampir bersamaan, database hanya menerima satu `INSERT`. Yang kalah mendapat pesan bahwa sesi sudah diambil, dan seluruh pengajuannya dibatalkan (tidak ada sesi yang terkunci setengah).

Sesi tetap terkunci selama status pengajuannya Menunggu, Ditinjau, Disetujui, atau Pembatalan diajukan (`StatusPeminjaman::mengunciSesi()`). Begitu pengajuan pindah ke status akhir (Ditolak, Kedaluwarsa, Dibatalkan, Selesai, Tidak Hadir), kuncinya dihapus; untuk yang belum lewat waktunya, sesi kembali Kosong.

Cara ini tidak butuh antrean atau lock aplikasi, cukup constraint di database.

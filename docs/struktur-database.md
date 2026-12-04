# Struktur database

| Tabel                | Isi penting                                                                                                                                         |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`              | `nim` (unik), `name`, `email`, `peran`, `aktif`, `wajib_ganti_password`, `diblokir_sampai`                                                          |
| `pengaturan`         | `kunci` (primary), `nilai` (JSON)                                                                                                                   |
| `labs`               | `nama`, `kapasitas`, `hari_operasional` (JSON), `jenis_waktu`, `aktif`                                                                              |
| `sesi`               | `nama`, `jam_mulai`, `jam_selesai`, `urutan` (unik)                                                                                                 |
| `jadwal_rutin`       | `lab_id`, `hari` (ISO 1–7), `sesi_id`, `keterangan`, `berlaku_mulai`, `berlaku_sampai`                                                              |
| `penutupan_lab`      | `lab_id`, `tanggal` (unik per lab), `alasan`                                                                                                        |
| `hari_libur`         | `tanggal` (unik), `keterangan`                                                                                                                      |
| `peminjaman`         | `pengaju_id`, `lab_id`, `tanggal`, `keperluan`, `surat_path`, `status`, alasan tolak/batal, waktu tiap transisi, `selesai_pada`, `tidak_hadir_pada` |
| `peminjaman_anggota` | pivot `peminjaman_id` + `user_id`                                                                                                                   |
| `peminjaman_sesi`    | pivot `peminjaman_id` + `sesi_id`                                                                                                                   |
| `kunci_sesi`         | unik `(lab_id, tanggal, sesi_id)`, lihat [kunci-sesi.md](kunci-sesi.md)                                                                             |
| `riwayat_blokir`     | `user_id`, `peminjaman_id`, `alasan`, `berlaku_sampai`, data pencabutan                                                                             |
| `notifications`      | notifikasi database Laravel                                                                                                                         |

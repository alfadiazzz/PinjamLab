# Kalender akademik

Tiga hal yang membuat sesi tidak bisa dipinjam:

| Jenis         | Tabel           | Cakupan                                                                                                                                               |
| ------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Jadwal rutin  | `jadwal_rutin`  | Satu lab, satu hari dalam seminggu (1 = Senin … 7 = Minggu), satu sesi, berlaku dari `berlaku_mulai` sampai `berlaku_sampai` (biasanya satu semester) |
| Penutupan lab | `penutupan_lab` | Satu lab, satu tanggal penuh, dengan alasan                                                                                                           |
| Hari libur    | `hari_libur`    | Semua lab, satu tanggal; juga tidak dihitung sebagai hari kerja                                                                                       |

Saat admin menyimpan salah satunya, peminjaman aktif yang tertimpa langsung ditampilkan supaya admin bisa membatalkannya tanpa sanksi (lihat [hari-h.md](hari-h.md)).

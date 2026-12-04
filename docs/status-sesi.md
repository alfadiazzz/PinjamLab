# Status sesi di Jadwal Lab

Enum `App\Enums\StatusSesi`. Mahasiswa melihat status ini per lab, per tanggal, per sesi, **tanpa nama peminjam**.

| Status   | Arti                                                       | Warna            |
| -------- | ---------------------------------------------------------- | ---------------- |
| Kosong   | Bisa diajukan                                              | hijau `#2E9E6B`  |
| Diajukan | Terkunci oleh pengajuan Menunggu/Ditinjau                  | kuning `#E3A72F` |
| Dipinjam | Terkunci oleh pengajuan Disetujui atau Pembatalan diajukan | oranye `#E8743B` |
| Terpakai | Dipakai jadwal rutin kuliah                                | abu `#9AA5B1`    |
| Ditutup  | Penutupan lab, hari libur, atau di luar hari operasional   | abu `#9AA5B1`    |

Hanya sesi **Kosong** yang bisa dipilih untuk pengajuan baru.

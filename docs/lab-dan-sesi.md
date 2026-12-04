# Lab dan sesi

## Lab

Tabel `labs`: nama unik, `kapasitas` (batas jumlah anggota satu pengajuan), `hari_operasional` sendiri, dan `aktif`. Kolom `jenis_waktu` saat ini selalu `sesi_tetap`; disiapkan untuk ruangan "jam bebas" yang belum dibangun.

## Sesi

Semua lab memakai 4 sesi tetap (tabel `sesi`, diurutkan dengan kolom `urutan`):

| Sesi   | Jam default |
| ------ | ----------- |
| Sesi 1 | 07.00–09.30 |
| Sesi 2 | 09.30–12.00 |
| Sesi 3 | 12.30–15.00 |
| Sesi 4 | 15.00–17.30 |

Admin bisa mengubah jam sesi, asalkan tidak tumpang tindih dengan sesi lain. "Sesi berurutan" berarti `urutan`-nya bersebelahan, misalnya Sesi 2 + Sesi 3.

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

### Aturan mengubah jam sesi

- Format jam `JJ:MM`, misalnya `07:00`. Jam selesai harus setelah jam mulai.
- Sesi boleh dimulai tepat saat sesi sebelumnya selesai, tetapi tidak boleh tumpang tindih.
- Sesi 1 bebas dimulai lebih pagi dan Sesi 4 bebas selesai lebih sore, karena tidak ada sesi lain di sisi itu.
- Jumlah sesi tetap empat; sesi tidak bisa ditambah atau dihapus.

# Notifikasi

Memakai notifikasi database bawaan Laravel (tabel `notifications`). Belum ada email.

| Kelas                    | Penerima  | Kapan                                             |
| ------------------------ | --------- | ------------------------------------------------- |
| `PengajuanBaru`          | Admin     | Mahasiswa mengirim pengajuan                      |
| `PembatalanBaru`         | Admin     | Mahasiswa mengajukan pembatalan setelah disetujui |
| `StatusPengajuanBerubah` | Pengaju   | Disetujui, Ditolak, Kedaluwarsa, atau Dibatalkan  |
| `AkunDiblokir`           | Mahasiswa | Diblokir, beserta tanggal berakhirnya             |
| `BlokirDicabut`          | Mahasiswa | Blokir dicabut admin                              |

Lonceng dengan jumlah belum dibaca ada di navbar mahasiswa, bottom nav HP, dan header admin. Route: `GET /notifikasi`, `POST /notifikasi/{id}/baca`, `POST /notifikasi/baca-semua`.

## Perilaku halaman notifikasi

- Ditampilkan 20 per halaman, yang terbaru di atas.
- Membuka satu notifikasi menandainya dibaca, lalu mengarahkan ke halaman yang dituju notifikasi itu (misalnya detail pengajuan).
- **Tandai semua dibaca** hanya memengaruhi notifikasi milik pengguna yang sedang login.
- Notifikasi milik orang lain tidak bisa dibuka (404).
- Admin meninjau pengajuan tidak membuat notifikasi; pengaju baru diberi tahu saat ada keputusan.

## Isi pesan

| Kejadian                | Judul                         | Isi pesan                                                       |
| ----------------------- | ----------------------------- | --------------------------------------------------------------- |
| Pengajuan baru          | Pengajuan baru                | Nama pengaju, lab, dan tanggal                                  |
| Pembatalan diajukan     | Pembatalan perlu dikonfirmasi | Nama pengaju, lab, tanggal, dan alasan                          |
| Disetujui               | Pengajuan disetujui           | Lab, tanggal, dan pengingat membawa KTM                         |
| Ditolak                 | Pengajuan ditolak             | Lab, tanggal, dan alasan penolakan                              |
| Kedaluwarsa             | Pengajuan kedaluwarsa         | Lab, tanggal, dan keterangan belum diproses admin               |
| Dibatalkan admin        | Peminjaman dibatalkan         | Keterangan tanpa sanksi beserta alasannya                       |
| Pembatalan dikonfirmasi | Peminjaman dibatalkan         | Keterangan dengan atau tanpa sanksi blokir                      |
| Diblokir                | Akunmu diblokir               | Alasan dan tanggal berakhir, misalnya "14 Desember 2026, 10.00" |
| Blokir dicabut          | Blokir dicabut                | Catatan admin                                                   |

Tanggal ditulis dalam bahasa Indonesia, misalnya "Kamis, 10 Desember 2026". Tautan disimpan sebagai alamat relatif (`/admin/pengajuan/12`), jadi tetap berlaku walaupun domain berubah.

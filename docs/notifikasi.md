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

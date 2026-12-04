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

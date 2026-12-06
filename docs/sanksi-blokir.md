# Sanksi dan blokir

Dikelola `App\Services\Sanksi`. Setiap blokir dicatat di tabel `riwayat_blokir`; tanggal berakhir yang berlaku disimpan di `users.diblokir_sampai`.

| Penyebab                                    | Lama (default) | Yang diblokir           |
| ------------------------------------------- | -------------- | ----------------------- |
| Batal setelah Disetujui, dikonfirmasi admin | 14 hari        | Pengaju + semua anggota |
| Tidak hadir                                 | 30 hari        | Pengaju + semua anggota |
| Dibatalkan admin (lab rusak/bentrok)        | tanpa sanksi   | —                       |

- Saat mengonfirmasi pembatalan, admin boleh **membebaskan** sanksi untuk alasan darurat.
- **Bertumpuk:** kalau sudah diblokir, yang dipakai tanggal berakhir paling lambat, bukan dijumlahkan.
- **Cabut:** admin bisa mencabut blokir dengan catatan; `dicabut_oleh`, `dicabut_pada`, dan `catatan_cabut` tersimpan di riwayat.
- Selama diblokir, mahasiswa tidak bisa mengajukan dan tidak bisa dimasukkan sebagai anggota. Beranda dan Jadwal Lab menampilkan banner beserta tanggal berakhir dan alasannya, pemilihan sesi di Jadwal Lab dikunci, dan akses langsung ke `/pengajuan/buat` dialihkan ke Jadwal Lab.

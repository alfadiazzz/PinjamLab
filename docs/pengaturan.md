# Pengaturan

Angka aturan disimpan di tabel `pengaturan` (kunci + nilai JSON) dan selalu dibaca lewat `App\Services\Pengaturan`, tidak ditulis mati di kode.

| Aturan                                | Default          |
| ------------------------------------- | ---------------- |
| Jarak minimal pengajuan               | 7 hari kerja     |
| Jarak maksimal pengajuan              | 30 hari kalender |
| Pengajuan aktif per pengaju           | 2                |
| Sesi berurutan per pengajuan          | 3                |
| Blokir karena batal setelah disetujui | 14 hari          |
| Blokir karena tidak hadir             | 30 hari          |
| Ukuran maksimal surat BEM             | 5 MB             |
| Hari operasional                      | Senin–Jumat      |

Perubahan **tidak berlaku surut**: pengajuan dan blokir yang sudah ada tetap memakai angka saat dibuat. Landing page juga membaca angka dari sini, jadi teks aturannya ikut berubah.

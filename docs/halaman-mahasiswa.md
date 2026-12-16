# Halaman mahasiswa

Berkas React ada di `resources/js/pages/mahasiswa`. Di HP, navigasinya memakai bottom nav: Beranda, Jadwal Lab, Pengajuan, Notifikasi.

| Halaman          | Berkas                | Isi                                                                                       |
| ---------------- | --------------------- | ----------------------------------------------------------------------------------------- |
| Beranda          | `beranda.tsx`         | Pengajuan aktif, jadwal terdekat, sisa kuota, tanggal paling cepat, banner blokir         |
| Jadwal Lab       | `jadwal.tsx`          | Status sesi per minggu; pilih 1–3 sesi berurutan yang Kosong; banner blokir saat diblokir |
| Buat Pengajuan   | `pengajuan/buat.tsx`  | Keperluan, anggota (NIM), unggah surat BEM                                                |
| Pengajuan Saya   | `pengajuan/index.tsx` | Daftar pengajuan sebagai pengaju maupun anggota                                           |
| Detail Pengajuan | `pengajuan/show.tsx`  | Status, sesi, anggota, tombol batal atau ajukan pembatalan                                |
| Notifikasi       | `../notifikasi.tsx`   | Dipakai bersama dengan admin                                                              |

Mahasiswa tidak pernah melihat nama peminjam lain di halaman mana pun.

## Tahapan di Detail Pengajuan

Detail pengajuan menampilkan empat tahapan: Menunggu → Ditinjau → Disetujui → Selesai. Perhitungannya ada di `tahapanPengajuan()` (`resources/js/lib/peminjaman.ts`):

- Pengajuan yang Ditolak, Dibatalkan, atau Kedaluwarsa berhenti di langkah tempat ia berhenti, dan label langkah itu diganti dengan statusnya. Contoh: dibatalkan saat Menunggu menjadi "Menunggu → Dibatalkan".
- Pembatalan yang masih diajukan tetap berada di langkah Disetujui.
- Tidak Hadir mengganti label langkah terakhir dan ditandai gagal.
- Setiap langkah yang sudah dicapai menampilkan waktunya.

# Halaman mahasiswa

Berkas React ada di `resources/js/pages/mahasiswa`. Di HP, navigasinya memakai bottom nav: Beranda, Jadwal Lab, Pengajuan, Notifikasi.

| Halaman          | Berkas                | Isi                                                                                       |
| ---------------- | --------------------- | ----------------------------------------------------------------------------------------- |
| Beranda          | `beranda.tsx`         | Pengajuan aktif, sisa kuota, tanggal paling cepat, banner blokir                          |
| Jadwal Lab       | `jadwal.tsx`          | Status sesi per minggu; pilih 1–3 sesi berurutan yang Kosong; banner blokir saat diblokir |
| Buat Pengajuan   | `pengajuan/buat.tsx`  | Keperluan, anggota (NIM), unggah surat BEM                                                |
| Pengajuan Saya   | `pengajuan/index.tsx` | Daftar pengajuan sebagai pengaju maupun anggota                                           |
| Detail Pengajuan | `pengajuan/show.tsx`  | Status, sesi, anggota, tombol batal atau ajukan pembatalan                                |
| Notifikasi       | `../notifikasi.tsx`   | Dipakai bersama dengan admin                                                              |

Mahasiswa tidak pernah melihat nama peminjam lain di halaman mana pun.

# Halaman admin

Berkas React ada di `resources/js/pages/admin`. Tampilannya latar krem dengan sidebar putih, tanpa adegan 3D.

| Halaman             | Berkas                                      | Isi                                                                       |
| ------------------- | ------------------------------------------- | ------------------------------------------------------------------------- |
| Beranda             | `beranda.tsx`                               | Jumlah Menunggu, pembatalan masuk, peminjaman hari ini, pengajuan terlama |
| Pengajuan           | `pengajuan/index.tsx`, `pengajuan/show.tsx` | Tinjau, Setujui, Tolak dengan alasan, Batalkan tanpa sanksi               |
| Peminjaman Hari Ini | `hari-ini.tsx`                              | Tandai Selesai atau Tidak Hadir                                           |
| Pembatalan          | `pembatalan.tsx`                            | Konfirmasi, dengan atau tanpa sanksi                                      |
| Mahasiswa           | `mahasiswa.tsx`                             | Impor, aktif/nonaktif, cabut blokir, reset password                       |
| Lab                 | `lab.tsx`                                   | Nama, kapasitas, hari operasional                                         |
| Sesi                | `sesi.tsx`                                  | Jam empat sesi tetap                                                      |
| Jadwal Rutin        | `jadwal-rutin.tsx`                          | Jadwal kuliah mingguan per semester                                       |
| Kalender            | `kalender.tsx`                              | Penutupan lab dan hari libur                                              |
| Pengaturan          | `pengaturan.tsx`                            | Angka aturan peminjaman                                                   |

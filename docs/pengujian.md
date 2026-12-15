# Pengujian

Tes ditulis dengan Pest dan berjalan di MariaDB, database `pinjamlab_test` (diatur di `phpunit.xml`). Server database harus menyala.

```bash
php artisan test
php artisan test --filter=PengajuanTest
```

Untuk menjalankan satu tes saja, pakai potongan namanya:

```bash
php artisan test --filter="keperluan kosong ditolak"
```

## Tes per fitur (`tests/Feature`)

| File                   | Yang diuji                                                           |
| ---------------------- | -------------------------------------------------------------------- |
| `AutentikasiTest`      | Login NIM, akun nonaktif, ganti password wajib                       |
| `ImporMahasiswaTest`   | Impor `.csv`/`.xlsx`, baris gagal, password acak sekali unduh        |
| `PengaturanTest`       | Simpan dan baca angka aturan                                         |
| `LabSesiTest`          | Lab, kapasitas, jam sesi tidak tumpang tindih                        |
| `KalenderTest`         | Jadwal rutin, penutupan, hari libur                                  |
| `HariKerjaTest`        | Tanggal paling cepat dan paling jauh                                 |
| `KetersediaanSesiTest` | Lima status sesi                                                     |
| `PengajuanTest`        | Syarat pengajuan dan kunci sesi                                      |
| `AlurStatusTest`       | Transisi status dan kedaluwarsa                                      |
| `PembatalanTest`       | Pembatalan setelah disetujui                                         |
| `SanksiTest`           | Blokir bertumpuk dan pencabutan                                      |
| `HariHTest`            | Selesai, Tidak Hadir, pembatalan admin                               |
| `NotifikasiTest`       | Notifikasi ke pengaju, mahasiswa, dan admin                          |
| `BerandaTest`          | Isi beranda mahasiswa dan admin                                      |
| `ValidasiBahasaTest`   | Locale `id` dan pesan validasi serta autentikasi berbahasa Indonesia |
| `LandingPageTest`      | Data lab aktif, ringkasan sesi, dan hari libur pada landing page     |

Proyek ini dikerjakan dengan TDD: tes ditulis dulu, dipastikan gagal, baru fiturnya dibuat. Selain 16 file fitur utama di atas, `php artisan test` juga menjalankan tes bawaan autentikasi dan pengaturan akun (`tests/Feature/Auth`, `tests/Feature/Settings`, `DashboardTest`, `ExampleTest`, dan `tests/Unit/ExampleTest`).

## Pola penulisan tes

- Setiap file punya fungsi bantu sendiri untuk menyiapkan data, misalnya `pengajuan()` di `AlurStatusTest` atau `ajukan()` di `PengajuanTest`. Pakai fungsi yang sudah ada sebelum menulis yang baru.
- Waktu dikunci dengan `$this->travelTo(...)` di `beforeEach`, supaya perhitungan H-7, kedaluwarsa, dan blokir selalu memberi hasil yang sama.
- Unggahan surat memakai `Storage::fake('local')`, jadi tes tidak menulis file sungguhan.
- Satu tes memeriksa satu perilaku. Nama tes ditulis sebagai kalimat Bahasa Indonesia yang menjelaskan aturan, misalnya `keperluan kosong ditolak`.

## Tes TypeScript

Fungsi murni di `resources/js/lib` (perhitungan H-7, format tanggal, ringkasan sesi, warna status) diuji dengan Vitest bawaan Vite+. File tesnya berada di sebelah file aslinya dengan akhiran `.test.ts`, misalnya `resources/js/lib/hari-kerja.test.ts`.

```bash
npm run test
```

Sesuai panduan Vite+, impor fungsi tes dari `vite-plus/test`:

```ts
import { expect, test } from 'vite-plus/test';
```

Tes ini tidak menyentuh database, jadi bisa dijalankan tanpa MariaDB.

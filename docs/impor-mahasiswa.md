# Impor data mahasiswa

Menu **Mahasiswa → Impor Data Mahasiswa**. Diproses oleh `App\Services\ImporMahasiswa`, dibaca dengan OpenSpout.

## Format file

`.csv` (pemisah koma atau titik koma) atau `.xlsx`, ukuran maksimal **2 MB**, dengan baris judul:

| Kolom      | Wajib | Aturan                                                                      |
| ---------- | ----- | --------------------------------------------------------------------------- |
| `nim`      | ya    | maks. 30 karakter, tidak boleh dobel di file yang sama, bukan milik admin   |
| `nama`     | ya    | maks. 255 karakter                                                          |
| `email`    | ya    | format email, maks. 255 karakter, belum dipakai NIM lain                    |
| `password` | tidak | kosong = dibuatkan password acak 10 karakter (huruf dan angka tanpa simbol) |

Contoh:

```csv
nim,nama,email,password
245150200111001,Budi Santoso,budi@student.ub.ac.id,
245150200111002,Sari Dewi,sari@student.ub.ac.id,rahasia123
```

File contoh siap impor (18 mahasiswa fiktif, password uji `pinjamlab123`, dua baris tanpa password untuk mencoba password acak): [contoh-mahasiswa.csv](contoh-mahasiswa.csv).

## Cara file dibaca

- Judul kolom tidak peka huruf besar (`NIM` sama dengan `nim`), dan urutan kolom bebas.
- Spasi di awal dan akhir setiap nilai dibuang; email disimpan dengan huruf kecil.
- Baris yang seluruhnya kosong dilewati. Nomor baris di laporan gagal tetap mengikuti nomor baris di file.
- Di `.xlsx`, hanya sheet pertama yang dibaca. NIM yang tersimpan sebagai sel angka tetap terbaca utuh.
- File yang tidak bisa dibuka (misalnya `.xlsx` rusak) ditolak dengan pesan "File tidak bisa dibaca".
- Impor ulang tidak mengubah password akun yang sudah ada, walaupun kolom `password` diisi.

## Hasil

- NIM baru dibuat, NIM yang sudah ada diperbarui nama dan emailnya.
- Baris gagal dilaporkan dengan nomor baris, NIM, dan alasannya; baris lain tetap diproses.
- Password acak disimpan terenkripsi di cache selama 1 jam dan **hanya bisa diunduh sekali**. Unduhan kedua mengembalikan `404` (tautan tidak berlaku lagi).

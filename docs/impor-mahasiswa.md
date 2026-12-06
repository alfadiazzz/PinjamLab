# Impor data mahasiswa

Menu **Mahasiswa → Impor Data**. Diproses oleh `App\Services\ImporMahasiswa`, dibaca dengan OpenSpout.

## Format file

`.csv` (pemisah koma atau titik koma) atau `.xlsx`, dengan baris judul:

| Kolom      | Wajib | Aturan                                                 |
| ---------- | ----- | ------------------------------------------------------ |
| `nim`      | ya    | maks. 30 karakter, tidak boleh dobel di file yang sama |
| `nama`     | ya    | maks. 255 karakter                                     |
| `email`    | ya    | format email                                           |
| `password` | tidak | kosong = dibuatkan password acak 10 karakter           |

Contoh:

```csv
nim,nama,email,password
245150200111001,Budi Santoso,budi@student.ub.ac.id,
245150200111002,Sari Dewi,sari@student.ub.ac.id,rahasia123
```

File contoh siap impor (18 mahasiswa fiktif, password uji `pinjamlab123`, dua baris tanpa password untuk mencoba password acak): [contoh-mahasiswa.csv](contoh-mahasiswa.csv).

## Hasil

- NIM baru dibuat, NIM yang sudah ada diperbarui nama dan emailnya.
- Baris gagal dilaporkan dengan nomor baris, NIM, dan alasannya; baris lain tetap diproses.
- Password acak disimpan terenkripsi di cache selama 1 jam dan **hanya bisa diunduh sekali**. Unduhan kedua kosong.

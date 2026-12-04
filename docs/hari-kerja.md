# Menghitung hari kerja

Layanan `App\Services\HariKerja` menentukan rentang tanggal yang boleh dipilih.

- **Paling cepat:** maju N hari kerja (default 7) dari hari pengajuan. Hari pengajuan tidak dihitung. Hari kerja = hari operasional (default Senin–Jumat) yang bukan hari libur.
- **Paling jauh:** hari pengajuan + N hari kalender (default 30).

## Contoh

Mengajukan **Senin, 30 November 2026**:

| Hitungan | Tanggal                        |
| -------- | ------------------------------ |
| 1        | Selasa, 1 Des                  |
| 2        | Rabu, 2 Des                    |
| 3        | Kamis, 3 Des                   |
| 4        | Jumat, 4 Des                   |
| —        | Sabtu–Minggu dilewati          |
| 5        | Senin, 7 Des                   |
| 6        | Selasa, 8 Des                  |
| 7        | **Rabu, 9 Des** ← paling cepat |

Kalau ada hari libur di tengah rentang itu, tanggal paling cepat mundur satu hari kerja lagi.

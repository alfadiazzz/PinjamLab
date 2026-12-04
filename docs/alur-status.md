# Alur status pengajuan

Enum `App\Enums\StatusPeminjaman`, transisinya dijaga `App\Services\AlurStatus`.

```
Menunggu ──(admin Tinjau)──▶ Ditinjau ──▶ Disetujui ──▶ Selesai
   │                            │             │
   │                            ├──▶ Ditolak  ├──▶ Tidak Hadir
   │                            │             │
   ├──(mahasiswa batal)──▶ Dibatalkan         └──▶ Pembatalan diajukan ──(admin konfirmasi)──▶ Dibatalkan
   │
   └──(sesi pertama dimulai)──▶ Kedaluwarsa  (juga dari Ditinjau)
```

## Aturan penting

- Admin **wajib Tinjau dulu** sebelum Setujui atau Tolak. Tolak wajib dengan alasan.
- Mahasiswa bisa membatalkan sendiri hanya saat **Menunggu**. Saat Ditinjau tidak bisa.
- Setelah Disetujui, pembatalan lewat form alasan dan butuh konfirmasi admin; ini memicu blokir. Lihat [sanksi-blokir.md](sanksi-blokir.md).
- Admin bisa membatalkan pengajuan yang belum berakhir (Menunggu sampai Pembatalan diajukan) **tanpa sanksi**, misalnya karena lab rusak atau bentrok.
- Status akhir: Ditolak, Kedaluwarsa, Dibatalkan, Selesai, Tidak Hadir.

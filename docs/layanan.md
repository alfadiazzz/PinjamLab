# Kelas layanan

Aturan bisnis ada di `app/Services`, bukan di controller. Controller hanya menerima request, memanggil layanan, lalu merender halaman Inertia.

| Layanan               | Tanggung jawab                                                                           |
| --------------------- | ---------------------------------------------------------------------------------------- |
| `Pengaturan`          | Membaca dan menyimpan angka aturan dari tabel `pengaturan`                               |
| `HariKerja`           | Menghitung tanggal pemakaian paling cepat dan paling jauh                                |
| `KetersediaanSesi`    | Menentukan status setiap sesi: Ditutup > Terpakai > Dipinjam > Diajukan > Kosong         |
| `PengajuanPeminjaman` | Memeriksa syarat pengajuan dan membuat kunci sesi                                        |
| `AlurStatus`          | Satu-satunya tempat status pengajuan berubah; melepas kunci sesi dan mengirim notifikasi |
| `Sanksi`              | Memblokir, menghitung blokir bertumpuk, dan mencabut blokir                              |
| `ImporMahasiswa`      | Membaca file impor dan membuat atau memperbarui akun                                     |

Karena semua aturan ada di sini, aturan yang sama berlaku dari halaman mana pun dan dari penjadwal.

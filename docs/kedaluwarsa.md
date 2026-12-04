# Kedaluwarsa otomatis

Pengajuan yang masih **Menunggu** atau **Ditinjau** saat sesi pertamanya dimulai (WIB) berubah jadi **Kedaluwarsa**, dan sesinya dilepas.

Dijalankan oleh perintah `php artisan pinjamlab:kedaluwarsakan`, yang dijadwalkan di `routes/console.php` setiap menit dengan `withoutOverlapping()`.

```bash
# di komputer sendiri
php artisan schedule:work

# di server (cron)
* * * * * cd /path/ke/PinjamLab && php artisan schedule:run >> /dev/null 2>&1
```

Kalau statusnya berubah di antara dibaca dan diproses (misalnya admin baru saja menyetujui), pengajuan itu dilewati, bukan dipaksa kedaluwarsa.

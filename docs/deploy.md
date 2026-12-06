# Memasang di server

Daftar periksa untuk server (bukan sistem resmi kampus, hanya untuk demo):

1. PHP 8.3+, Composer, Node.js 20+, MariaDB/MySQL.
2. Salin `.env.example` ke `.env`, isi database, set `APP_ENV=production` dan `APP_DEBUG=false`, ganti `ADMIN_PASSWORD`.
3. Pasang dan bangun:

    ```bash
    composer install --no-dev --optimize-autoloader
    php artisan key:generate
    php artisan migrate --seed --force
    npm ci && npm run build
    php artisan optimize
    ```

4. Pastikan `storage/` dan `bootstrap/cache/` bisa ditulis web server. Surat BEM tersimpan di `storage/app/private`, jangan dibuat publik.
5. Pasang cron untuk kedaluwarsa:

    ```
    * * * * * cd /path/ke/PinjamLab && php artisan schedule:run >> /dev/null 2>&1
    ```

6. Arahkan document root ke folder `public/`.

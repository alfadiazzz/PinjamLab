# Pemeriksaan kualitas kode

| Alat                        | Perintah                              | Cakupan                                                                        |
| --------------------------- | ------------------------------------- | ------------------------------------------------------------------------------ |
| Pint (preset `laravel`)     | `vendor/bin/pint`                     | Format PHP                                                                     |
| PHPStan + Larastan, level 7 | `composer types:check`                | Analisis statis `app/`, `bootstrap/app.php`, `config/`, `database/`, `routes/` |
| Vite+ (`vp check`)          | `npm run check` / `npm run check:fix` | Format dan lint TypeScript, CSS, Markdown                                      |
| TypeScript                  | `npm run types:check`                 | Pengecekan tipe React                                                          |
| Vitest (`vp test`)          | `npm run test`                        | Tes unit fungsi di `resources/js/lib`                                          |
| Pest                        | `php artisan test`                    | Tes fitur dan unit                                                             |

Semuanya dijalankan sekaligus dengan:

```bash
composer ci:check
```

GitHub Actions (`.github/workflows/tests.yml`) menjalankan perintah yang sama dengan MariaDB. Jalankan `npm run check:fix` sebelum commit supaya format Markdown dan kode tidak membuat CI gagal.

# ROAST & RISE — Coffee · Bakery · Daily Ritual

Monorepo **Laravel 12 + Inertia.js (React) + Tailwind CSS + Framer Motion** untuk operasional kafe & bakery: Landing Page editorial, Katalog & Order Pelanggan, Pembayaran (`manual` / `sandbox` DOKU), Delivery Mandiri, POS Kasir & Antrean Harian WIB, Voucher & Ledger Poin, Laporan & Kas Kecil, serta CMS Artikel & Ulasan Terkurasi.

---

## Stack Utama
- **Backend:** PHP 8.2+, Laravel 12, Laravel Socialite (Google OAuth khusus `user`)
- **Frontend:** React 19, Inertia.js, Tailwind CSS v4, Framer Motion, Lucide Icons
- **Database:** SQLite (lokal cepat) atau MySQL 8.0 / PostgreSQL
- **CI:** GitHub Actions (`.github/workflows/ci.yml` — `npm run build`, `php artisan test`, `./vendor/bin/pint --test`)

---

## Menjalankan Lokal

### 1. Instalasi Dependensi & Env
```bash
composer install
npm install
cp .env.example .env
php artisan key:generate
```

### 2. Pilihan Database (SQLite atau MySQL)
- **SQLite (default `.env.example`):**
  ```bash
  php artisan migrate:fresh --seed
  ```
- **MySQL:** ubah `DB_CONNECTION=mysql`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD` di `.env`, lalu jalankan `php artisan migrate:fresh --seed`.

### 3. Mode Pembayaran (`manual` vs `sandbox`)
Atur di `.env`:
- `PAYMENT_DRIVER=manual` — QRIS statis & transfer bank manual + konfirmasi bukti bayar + verifikasi oleh `kasir`/`admin`.
- `PAYMENT_DRIVER=sandbox` — DOKU Sandbox checkout URL + webhook `/webhooks/doku` dengan verifikasi HMAC-SHA256 (`DOKU_SECRET_KEY`).

### 4. Jalankan Server Pengembangan
```bash
php artisan serve
npm run dev
```
*(Di Windows PowerShell, gunakan `npm.cmd run dev` / `npm.cmd run build` bila eksekusi skrip PowerShell diblokir.)*

---

## Akun Demo (`APP_DEMO_MODE=true`)
Gunakan tombol **Quick Demo Login** di `/login` (hanya aktif bila `APP_DEMO_MODE=true`; password default: `password`):
- **Admin:** `admin@roastandrise.test` (`/admin`, `/admin/reports`, `/pos`)
- **Kasir:** `kasir@roastandrise.test` (`/pos`)
- **Pelanggan (`user`):** `pelanggan@roastandrise.test` (`/menu`, `/orders`)

Saat `APP_DEMO_MODE=true`:
- Upload file (gambar produk, thumbnail artikel, bukti bayar) dan hapus massal dinonaktifkan (`403`).

---

## Checklist Deploy & CI
1. Set `APP_ENV=production`, `APP_DEBUG=false`, dan `APP_DEMO_MODE=false` pada lingkungan produksi.
2. Isi `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DOKU_CLIENT_ID`, `DOKU_SECRET_KEY`, serta `PAYMENT_DRIVER=sandbox` (atau `manual`).
3. Jalankan `php artisan storage:link` jika upload file diaktifkan.
4. Jadwalkan `php artisan orders:cancel-expired` setiap 1–5 menit via cron untuk membatalkan order kedaluwarsa dan mengembalikan stok.
5. Pastikan seluruh pengecekan lulus sebelum push:
   ```bash
   npm run build
   php artisan test
   ./vendor/bin/pint --test
   ```

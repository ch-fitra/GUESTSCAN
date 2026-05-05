# 🚀 DEPLOYMENT GUIDE: Guest Scanner Web App
## Target Domain: `https://app.premier-engineering.co.id`

---

## 1. Domain & Environment Target
- **Frontend URL:** `https://app.premier-engineering.co.id`
- **Backend API URL:** `https://app.premier-engineering.co.id/api`

---

## 2. Persiapan Environment Production

### A. Frontend `.env.production`
File ini akan digunakan saat build React (`npm run build`).

```env
VITE_APP_NAME="Guest Scanner"
VITE_FRONTEND_URL=https://app.premier-engineering.co.id
VITE_API_BASE_URL=https://app.premier-engineering.co.id/api
```

### B. Backend `.env` (di Hosting)
Gunakan konfigurasi berikut di file `.env` Laravel pada server hosting Anda:

```env
APP_NAME="Guest Scanner"
APP_ENV=production
APP_KEY=                        # Jangan lupa diisi setelah generate key!
APP_DEBUG=false
APP_URL=https://app.premier-engineering.co.id
FRONTEND_URL=https://app.premier-engineering.co.id

LOG_CHANNEL=stack
LOG_LEVEL=error

DB_CONNECTION=mysql
DB_HOST=127.0.0.1               # Atau sesuaikan dengan host database dari cPanel Anda
DB_PORT=3306
DB_DATABASE=nama_database_cpanel
DB_USERNAME=user_database_cpanel
DB_PASSWORD=password_database_cpanel

BROADCAST_DRIVER=log
CACHE_DRIVER=file
FILESYSTEM_DISK=local
QUEUE_CONNECTION=sync
SESSION_DRIVER=file
SESSION_LIFETIME=120

SANCTUM_STATEFUL_DOMAINS=app.premier-engineering.co.id
SESSION_DOMAIN=.premier-engineering.co.id
```

---

## 3. Struktur Upload Hosting (Shared Hosting / cPanel)

Rekomendasi struktur direktori di cPanel agar lebih aman:

```
/home/user_cpanel/
├── backend-laravel/            <-- Isi semua file backend di luar public_html
└── public_html/
    └── app.premier-engineering.co.id/
        ├── index.html          <-- Dari folder frontend-react/dist/
        ├── assets/             <-- Dari folder frontend-react/dist/
        ├── .htaccess           <-- Wajib untuk React Router (lihat poin 4)
        └── api/                <-- Symlink atau konfigurasi alias (lihat poin 5)
```

---

## 4. Deploy Frontend (React)

1. Di komputer lokal, buka terminal dan arahkan ke folder `frontend-react`.
2. Pastikan file `.env.production` sudah ada dengan isi seperti di Poin 2.A.
3. Jalankan perintah build:
   ```bash
   npm install
   npm run build
   ```
4. Folder `dist/` akan terbentuk.
5. Upload seluruh isi dalam folder `dist/` ke direktori root domain `app.premier-engineering.co.id` di hosting Anda.
6. **SANGAT PENTING:** Upload juga file `public/.htaccess` yang telah dibuat ke dalam folder root domain di hosting agar refresh halaman React tidak mengalami *404 Not Found*.

---

## 5. Deploy Backend (Laravel)

1. Upload seluruh isi folder `backend-laravel` ke folder khusus di luar public_html, misal `/home/user_cpanel/backend-laravel`.
2. Pindahkan seluruh isi dari `/home/user_cpanel/backend-laravel/public` ke `/home/user_cpanel/public_html/app.premier-engineering.co.id/api`.
3. Edit file `index.php` yang dipindah tersebut, sesuaikan path-nya:
   ```php
   require __DIR__.'/../../backend-laravel/vendor/autoload.php';
   $app = require_once __DIR__.'/../../backend-laravel/bootstrap/app.php';
   ```
4. Di cPanel, buka **Terminal** atau akses SSH. Masuk ke folder backend:
   ```bash
   cd /home/user_cpanel/backend-laravel
   ```
5. Install dependensi (jika belum di-bundle):
   ```bash
   composer install --no-dev --optimize-autoloader
   ```

---

## 6. Setup Database

1. Buka **MySQL Databases** di cPanel.
2. Buat database baru (contoh: `u12345_guestscan`).
3. Buat user MySQL baru (contoh: `u12345_userdb`) beserta passwordnya.
4. Tambahkan user tersebut ke database dengan memberikan **ALL PRIVILEGES**.
5. Masukkan informasi database tersebut ke dalam file `.env` Laravel (lihat poin 2.B).

---

## 7. Optimasi & Migrasi

Jalankan perintah berikut di terminal cPanel (berada di direktori backend Laravel):

```bash
# Generate Application Key
php artisan key:generate

# Migrasi Database
php artisan migrate --force

# Menjalankan Seeder (opsional untuk membuat akun Admin awal)
php artisan db:seed --class=DatabaseSeeder --force

# Clear dan Cache Konfigurasi agar Laravel optimal
php artisan optimize:clear
php artisan config:cache
php artisan route:cache
php artisan view:cache
```

---

## 8. Checklist Final Sebelum Live

- [ ] Domain `https://app.premier-engineering.co.id` sudah menggunakan **HTTPS / SSL Valid**. (Wajib agar Kamera QR Code Scanner bisa diakses oleh browser HP).
- [ ] Buka `https://app.premier-engineering.co.id` → Pastikan tampil halaman Guest Scanner.
- [ ] Coba Login dengan Admin (`admin@gmail.com` / `password`).
- [ ] Test membuat Event baru dan Download QR Code. Pastikan QR mengarah ke `https://app.premier-engineering.co.id/checkin/...`.
- [ ] Test Scan QR menggunakan kamera HP untuk memastikan flow check-in berhasil.
- [ ] Coba refresh browser pada halaman `/admin/dashboard` atau halaman lain, pastikan tidak `404 Not Found` (artinya `.htaccess` sudah bekerja).
- [ ] Coba fitur Export Data (Download CSV), pastikan berhasil diunduh.
- [ ] Buka file `backend-laravel/.env` di server dan pastikan `APP_DEBUG=false`.
- [ ] **SEGERA** ganti password admin default melalui menu manajemen user di dashboard!

---

**Selamat, Guest Scanner Web App telah siap digunakan secara live! 🎉**

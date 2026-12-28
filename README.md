# LBH Ansor Tangerang Selatan — Laravel 12+ & React (Satu Folder)

Proyek ini menyatukan **backend Laravel 12+ (PHP & MySQL)** dan **frontend React (TypeScript, Vite, Tailwind CSS)** dalam **satu folder root**.

## Struktur Utama

- **Frontend React & Vite**: `index.html`, `src/`, `package.json`, `vite.config.ts`, `tsconfig.json`
- **Backend Laravel 12+ & MySQL**: `app/`, `bootstrap/`, `config/`, `database/`, `public/`, `routes/`, `storage/`, `artisan`, `composer.json`
- **Sinkronisasi Build SPA ke Laravel**: `scripts/sync-public.mjs` (dipanggil otomatis oleh `npm run build:laravel`)
- **Server Pratinjau Node/Express (AI Studio)**: `server.ts`, `server/` (memiliki kontrak `/api/v1/*` yang sama persis dengan Laravel untuk pratinjau instan tanpa PHP/MySQL)

---

## Cara 1: Menjalankan Full-Stack Laravel 12+ & MySQL di Lokal

### Persyaratan
- **PHP >= 8.2** (ekstensi: `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `json`)
- **Composer 2+**
- **MySQL 8.0+** (atau MariaDB)
- **Node.js 20+** & **npm**

### Langkah Menjalankan
```bash
# 1. Install dependensi PHP & JavaScript di folder root yang sama
composer install
npm install

# 2. Salin konfigurasi lingkungan & buat app key Laravel
cp .env.example .env
php artisan key:generate

# 3. Publikasikan migrasi Laravel Sanctum (jika belum ada)
php artisan vendor:publish --tag=sanctum-migrations

# 4. Edit .env:
#    - DB_DATABASE=lbh_ansor_tangsel (pastikan database kosong sudah dibuat)
#    - DB_USERNAME=... & DB_PASSWORD=...
#    - ADMIN_INITIAL_EMAIL=admin@lbhansortangsel.id
#    - ADMIN_INITIAL_PASSWORD=<kata-sandi-kuat-minimal-12-karakter>
#    - SESSION_DRIVER=file / CACHE_STORE=file (atau buat tabel sessions/cache jika pakai driver database)

# 5. Jalankan migrasi 13 tabel CMS & seeder konten awal
php artisan migrate --seed

# 6. Build React & salin ke folder public/ Laravel (tetap menjaga public/index.php)
npm run build:laravel

# 7. Jalankan server Laravel (melayani API /api/v1/* DAN frontend React di 1 port!)
php artisan serve --port=8000
```

Buka **`http://127.0.0.1:8000`** di browser:
- Website publik & halaman Admin CMS (`/admin`) dilayani langsung oleh `routes/web.php` (`public/app.html`).
- Seluruh API berada di `/api/v1/*` (`routes/api.php`) dan health check di `/up`.

---

## Cara 2: Mode Pratinjau Cepat (Node.js/Express Tanpa PHP/MySQL)

Cocok untuk pengembangan UI React atau pratinjau di lingkungan Node.js:

```bash
npm install
cp .env.example .env
npm run dev
```

Buka **`http://localhost:3000`**. Data perubahan CMS dan pengajuan konsultasi otomatis tersimpan di `.data/lbh_cms.json`.

---

## Ringkasan Endpoint `/api/v1`

- **Publik**: `GET /api/v1/health`, `GET /api/v1/public/bootstrap`, `POST /api/v1/consultations` (`throttle:5,1`)
- **Autentikasi**: `GET /api/v1/auth/status`, `POST /api/v1/auth/login` (`throttle:10,1`), `POST /api/v1/auth/logout`
- **Admin CMS (`auth:sanctum` + `role`)**: `GET /api/v1/admin/bootstrap`, CRUD 12 modul (`profile`, `services`, `team`, `activities`, `article-categories`, `articles`, `consultations`, `media`, `contact`, `settings`, `users`)

## Catatan Keamanan
- Kata sandi admin di-hash (`Hash::make` di Laravel / `scrypt` di Express) dan tidak pernah di-hardcode.
- Seluruh nilai sensitif `.env` di Laravel dibaca lewat `config/lbh.php` dan `config/cors.php` agar aman saat menjalankan `php artisan config:cache`.
- `public/app.html` digunakan (bukan `public/index.html`) agar `public/index.php` tetap menjadi front controller Laravel tanpa bentrok routing API.

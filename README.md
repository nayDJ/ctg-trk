# CTG TRK — Layanan Pengaduan Kecamatan Tarakan Tengah

Website layanan pengaduan masyarakat Kecamatan Tarakan Tengah (Fase 1).

## Stack

Laravel 13 · React (Inertia.js) · Tailwind CSS v4 · shadcn/ui · MySQL 8 · Redis (cache) · Apache 2.4 + PHP-FPM 8.5 · Pest (testing) · Modular Monolith (`app/Modules`)

## Prasyarat (sudah terpasang)

PHP 8.3+ (ext: pdo_mysql, redis, mbstring, fileinfo, xml, bcmath, intl, zip), Composer 2, Node 22+, MariaDB/MySQL, Redis, Apache + PHP-FPM.

## Setup

```bash
cp .env.example .env
# isi: DB_DATABASE=ctgtrk, DB_USERNAME=ctg, DB_PASSWORD=ctgtrk
composer install
npm install
php artisan key:generate
php artisan migrate --seed
npm run build
```

## Menjalankan

```bash
php artisan serve          # http://localhost:8000 (development)
# atau Apache: vhost /etc/httpd/conf.d/ctg-trk.conf → http://localhost
```

## Akun & Data Awal

3 role pengguna (login hanya via URL `/login`, tanpa tombol di halaman publik):

| Role | Akun |
|---|---|
| Super Admin | `admin@kecamatan-tarakan-tengah.go.id` / `Admin-TarakanTengah-2026` |
| Admin (petugas) | `petugas@kecamatan-tarakan-tengah.go.id` / `Petugas-TarakanTengah-2026` |
| User (kontributor konten) | `kontributor@kecamatan-tarakan-tengah.go.id` / `Kontributor-TarakanTengah-2026` |

Hak akses: **Super Admin** — semua modul + kelola akun & pengaturan. **Admin** — pengaduan, kategori, CRUD konten; tanpa kelola akun/pengaturan. **User** — tambah konten & edit miliknya sendiri; tanpa hapus, tanpa modul Pengaduan/Kategori.

| Database | `ctgtrk` · user `ctg` / `ctgtrk` |
| Redis | cache store (db index 1, prefix `kecamatan-tarakan-tengah-*`) |

7 kategori awal: Infrastruktur, Kebersihan, Keamanan, Pelayanan Publik, Lingkungan, Fasilitas Umum, Lainnya.

## Route Publik (tanpa login)

| URL | Fungsi |
|---|---|
| `/` | Beranda (hero, layanan, profil, maklumat, visi-misi, kontak) |
| `/profil` `/layanan` `/layanan/{slug}` | Halaman profil & layanan dinamis (CMS) |
| `/informasi` `/informasi/berita` `/informasi/berita/{slug}` `/informasi/agenda` `/informasi/galeri` | Berita (dengan pencarian `?q=`), agenda, galeri |
| `/kontak` `/privasi` | Kontak (dinamis) & kebijakan privasi |
| `/pengaduan/buat` | Form pengaduan (opsional anonim) |
| `/pengaduan/cek` | Cek status (tiket + kata sandi/link rahasia) |

## Route Admin (`/admin`, login diperlukan)

Dashboard (KPI + grafik, cache Redis 60 dtk) · Pengaduan (kelola status: VERIFIED → PROCESSING → COMPLETED/REJECTED + follow-up) · Kategori · **Berita · Agenda · Galeri · Layanan · Profil & Pengaturan (CMS konten)** · Users · Audit Log. Modul Pengaduan & Kategori hanya untuk Super Admin & Admin; kelola akun & pengaturan hanya Super Admin; role User menambah/mengedit konten miliknya (tanpa hapus).

Alur status: `SUBMITTED → VERIFIED → PROCESSING → COMPLETED` (atau `REJECTED` dengan alasan wajib).

## Rate Limit (Redis, per IP)

Login 5/menit · Kirim pengaduan 3/menit · Cek status 10/menit.

## Privasi

Nama & kontak pelapor di-mask (`B*** S******`) di seluruh tampilan publik; identitas lengkap hanya terlihat admin. Pengaduan anonim tidak mengekspos identitas sama sekali. Aturan tertulis: `PRD-CTG.txt` (PRD) & `DESIGN SYSTEM.txt` (spesifikasi desain, token di section 46 → `resources/css/app.css`).

## Testing

```bash
./vendor/bin/pest        # 40 tests · sqlite :memory: · CACHE_STORE=array
```

## Struktur Modul

```
app/Modules/
├── Complaint/   Models, Enums (ComplaintStatus), TicketGenerator, Controllers (publik)
├── Admin/       Controllers (dashboard, pengaduan, kategori, user, audit)
└── ...
app/Support/helpers.php   mask_name · mask_phone · mask_email
```

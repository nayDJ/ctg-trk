# CTG - Kecamatan Tarakan Tengah

Portal informasi dan layanan pengaduan masyarakat untuk Kecamatan Tarakan Tengah,
Kota Tarakan, Kalimantan Utara.

---

## 1. Tech Stack

### Backend

| Komponen       | Versi    | Fungsi                                           |
| -------------- | -------- | ------------------------------------------------ |
| PHP            | 8.3+     | Bahasa server utama                              |
| Laravel        | 13.x     | Framework (routing, ORM Eloquent, middleware, queue, cache, auth session) |
| Inertia.js     | 2.x      | Bridge server-client -- render React dari controller tanpa REST API terpisah |
| Ziggy          | 2.x      | Export route Laravel ke JavaScript (`route()`)   |
| MySQL          | 8.x      | Database utama (`ctgtrk`)                        |
| Redis          | 6.x+     | Cache store (dashboard admin) + rate limiter     |
| Sanctum        | 4.x      | Token-based auth (tersedia, belum dipakai aktif) |

### Frontend

| Komponen              | Versi    | Fungsi                                        |
| --------------------- | -------- | --------------------------------------------- |
| React                 | 18.x     | UI library                                    |
| TypeScript            | 5.x      | Type safety di seluruh frontend               |
| Vite                  | 8.x      | Build tool + dev server HMR                   |
| Tailwind CSS          | 4.x      | Utility-first CSS framework                   |
| Framer Motion         | 13.x     | Animasi (page transition, parallax, stagger, carousel) |
| Recharts              | 3.x      | Chart (bar, line, pie/donut)                  |
| Base UI (`@base-ui/react`) | 1.x | Headless UI primitives (dialog, popover, tabs, navigation menu, toast, collapsible) |
| shadcn (via `@reui` registry)    | - | Pre-built components (card, badge, chart, pagination, dialog) |
| Embla Carousel        | 8.x      | Carousel untuk galeri                         |
| Lucide React          | 1.x      | Icon library (1000+ icons)                    |
| class-variance-authority | 0.7.x | Variant management untuk komponen UI          |
| clsx + tailwind-merge | -        | Class name utilities                          |

### Testing & Dev Tools

| Komponen         | Fungsi                                          |
| ---------------- | ----------------------------------------------- |
| Pest 4           | Testing framework (wrapper PHPUnit)             |
| PHPUnit 12       | Test runner                                     |
| Laravel Pint     | PHP code style fixer (PSR-12)                   |
| Laravel Pail     | Real-time log viewer di terminal                |
| laravel-vite-plugin | Integrasi Vite + Laravel (Inertia page resolution) |

### Arsitektur

- **Monolith**: Laravel + React dalam satu project, komunikasi via Inertia (tanpa REST API terpisah)
- **Modular**: Backend diorganisir per modul di `app/Modules/{Complaint, InfoRequest, Cms, Admin, Content}`
- **Enum-based status**: `ComplaintStatus`, `InfoRequestStatus` dengan `label()`, `tone()`, `ordered()`
- **SSR-ready**: Inertia mendukung server-side rendering (belum diaktifkan)

---

## 2. Alur Sistem

### Alur Request Umum

```
User buka browser
    |
    v
Vite dev server / Production build
    |
    v
Laravel Router (routes/web.php)
    |
    |-- Middleware Stack
    |   |-- TrustProxies
    |   |-- HandleCors
    |   |-- PreventRequestsDuringMaintenance
    |   |-- ValidatePostSize
    |   |-- TrimStrings
    |   |-- ConvertEmptyStringsToNull
    |   |-- StartSession
    |   |-- ShareErrorsFromSession
    |   |-- HandleInertiaRequests (share: auth.user, flash, services)
    |   +-- AddLinkHeadersForPreloadedAssets
    |
    v
Controller (PHP)
    |
    |-- Query Database (Eloquent ORM)
    |   +-- Cache::remember() untuk data yang sering diakses
    |
    |-- AuditLog::record() untuk audit trail
    |
    v
Inertia::render('PageName', $props)
    |
    |-- Serialize props ke JSON
    |
    v
Inertia Middleware (vendor/inertiajs)
    |
    |-- X-Inertia: true header check
    |   |-- Partial reload? -> hanya fetch changed props
    |   +-- Full page load? -> render full page
    |
    v
React Frontend (resources/js/)
    |
    |-- app.tsx -> createInertiaApp()
    |   +-- resolvePageComponent() -> load Page component
    |
    v
Page Component (React)
    |
    |-- Terima props dari controller
    |-- Render UI dengan Tailwind CSS
    |-- Navigasi: <Link href="..."> -> Inertia.get/post/put/delete
    |
    v
User melihat halaman
```

### Alur Pengaduan (Public)

```
Masyarakat -> /pengaduan/buat -> Isi formulir -> Submit
    |
    v
ComplaintController::store()
    |-- Validasi input
    |-- Generate ticket (CTG-XXXXX) + tracking code (6 char)
    |-- Simpan ke complaints + complaint_histories (SUBMITTED)
    |-- Upload bukti ke storage/app/public/complaints/evidence/
    |
    v
/pengaduan/selesai/{ticket} -> Halaman sukses + nomor tiket
    |
    v
Masyarakat -> /pengaduan/cek -> Masukkan tiket -> Pantau status
    |
    v
ComplaintController::check()
    |-- Cari by ticket atau tracking_code
    |-- Return status + histories + follow_ups
    |
    v
Check.tsx -> Timeline tracking (Diterima -> Terverifikasi -> Diproses -> Selesai)
```

### Alur Admin

```
Admin login -> /admin/dashboard
    |
    |-- DashboardController::index()
    |   |-- Cache::remember('admin.dashboard.statistics', 60)
    |   |   |-- Total pengaduan, baru, diproses, selesai
    |   |   |-- Daily status (hari ini per status)
    |   |   |-- By category, by status, monthly trend
    |   |   +-- Content stats (berita, pejabat, kelurahan, dll)
    |   |-- Recent complaints (6 terbaru)
    |   +-- Unhandled complaints (belum ditindaklanjuti)
    |
    v
Dashboard.tsx -> 4 KPI cards + pie chart status + tabel pengaduan + content cards
    |
    |-- Polling otomatis tiap 30 detik (router.reload)
    |
    v
Admin navigasi ke modul -> /admin/pengaduan, /admin/statistik, dll
    |
    |-- Middleware: auth + not-user (super_admin & admin only)
    |
    v
CRUD operations -> Inertia router -> Controller -> Database
    |
    |-- AuditLog::record() untuk setiap perubahan
    |
    v
Cache invalidation (model events) -> Dashboard auto-refresh
```

---

## 3. Login

### API Login

**Endpoint**: `POST /login`

**Middleware**: `guest` (redirect ke dashboard jika sudah login) + `throttle:login` (5 attempt/menit per email+IP)

**Flow**:

```
POST /login
    |
    v
AuthenticatedSessionController::store()
    |
    v
LoginRequest::authenticate()
    |-- ensureIsNotRateLimited()
    |   |-- RateLimiter::tooManyAttempts(key, 5)
    |   |   |-- true -> throw ValidationException (locked, wait X detik)
    |   |   +-- false -> lanjut
    |
    |-- Auth::attempt(email, password, remember)
    |   |-- false -> RateLimiter::hit() -> throw "auth.failed"
    |   +-- true -> RateLimiter::clear() -> lanjut
    |
    v
$request->session()->regenerate() -> New session ID (anti fixation)
    |
    v
AuditLog::record($user, 'login') -> Simpan ke audit_logs
    |
    v
redirect()->intended('/admin/dashboard')
    +-- ->with('success', 'Selamat datang, {name}!')
```

**Response**: Redirect 302 ke `/admin/dashboard` dengan flash message.

### Auth Architecture

| Komponen             | Lokasi                                               | Fungsi                                     |
| -------------------- | ---------------------------------------------------- | ------------------------------------------ |
| `LoginRequest`       | `app/Http/Requests/Auth/LoginRequest.php`            | Validasi + autentikasi + rate limit         |
| `AuthenticatedSessionController` | `app/Http/Controllers/Auth/AuthenticatedSessionController.php` | Render login, handle login/logout |
| `UserRole` enum      | `app/Enums/UserRole.php`                             | 3 role: `super_admin`, `admin`, `user`     |
| `User` model         | `app/Models/User.php`                                | `isUser()`, `isSuperAdmin()`, casts role   |
| `HandleInertiaRequests` | `app/Http/Middleware/HandleInertiaRequests.php`     | Share `auth.user` ke semua halaman          |

### Role System

```php
// app/Enums/UserRole.php
enum UserRole: string
{
    case SuperAdmin = 'super_admin';  // Akses penuh
    case Admin = 'admin';             // Kecuali manajemen user + tidak bisa hapus
    case User = 'user';               // Hanya konten (berita, pejabat, galeri, dll)
}
```

**Middleware**:

| Middleware            | Cek                          | Akses yang diizinkan              |
| --------------------- | ---------------------------- | --------------------------------- |
| `auth`                | Session valid                | Semua yang login                  |
| `not-user`            | Role bukan `user`            | `super_admin` + `admin`           |
| `super-admin`         | Role == `super_admin`        | `super_admin` saja                |

### Halaman Login (Frontend)

```
Login.tsx
    |-- Background: InfiniteGrid (monokrom teal pattern)
    |-- Logo + "Kecamatan Tarakan Tengah - Panel Admin"
    |-- Form card (bg-white/90 backdrop-blur):
    |   |-- Email input
    |   |-- Password input
    |   +-- "Masuk" button (h-11, full-width)
    |
    |-- onSubmit -> Inertia useForm -> post(route('login'))
    |   |-- onFinish -> reset('password')
    |   +-- errors -> tampilkan di bawah field
    |
    +-- Flash success -> ToastProvider -> toast notification
```

### Logout

```
POST /logout
    |
    v
AuthenticatedSessionController::destroy()
    |-- AuditLog::record($user, 'logout')
    |-- Auth::guard('web')->logout()
    |-- $request->session()->invalidate()
    +-- $request->session()->regenerateToken()
    |
    v
Redirect ke '/' (halaman utama)
```

**Frontend**: Tombol "Keluar" di sidebar -> ConfirmDelete dialog -> klik "Keluar" -> `router.post('/logout')`

---

## 4. Database

### Entity-Relationship (Text)

```
users
  +--< complaints (created_by)            [nullable]
  +--< complaint_histories (admin_id)     [nullable]
  +--< info_requests (handled_by)         [nullable]
  +--< info_request_histories (admin_id)  [nullable]
  +--< audit_logs (admin_id)              [nullable]
  +--< posts (created_by)                 [nullable]
  +--< agendas (created_by)               [nullable]
  +--< galleries (created_by)             [nullable]
  +--< services (created_by)              [nullable]
  +--< officials (created_by)             [nullable]
  +--< sliders (created_by)               [nullable]
  +--< villages (created_by)              [nullable]
  +--< ppid_documents (created_by)        [nullable]

categories
  +--< complaints (category_id)

complaints
  +--< complaint_histories (complaint_id) [cascade]
  +--< complaint_files (complaint_id)     [cascade]

info_requests
  +--< info_request_histories (info_request_id) [cascade]
  +--< info_request_files (info_request_id)     [cascade]

sessions (Laravel default, session-based auth)
cache (Laravel default, Redis backup)
jobs (Laravel default, queue database)
```

### Schema Lengkap

#### users

| Kolom            | Tipe                    | Keterangan                        |
| ---------------- | ----------------------- | --------------------------------- |
| `id`             | bigint (PK)             | Auto-increment                    |
| `name`           | varchar(255)            | Nama pengguna                     |
| `email`          | varchar(255) unique     | Email (login identifier)          |
| `email_verified_at` | timestamp nullable  | Waktu verifikasi email            |
| `password`       | varchar(255)            | Hashed (bcrypt via Laravel)       |
| `role`           | enum                    | `super_admin`, `admin`, `user`    |
| `remember_token` | varchar(100)            | "Remember me" token               |
| `created_at`     | timestamp               | Waktu pembuatan                   |
| `updated_at`     | timestamp               | Waktu update terakhir             |

#### sessions

| Kolom          | Tipe             | Keterangan                       |
| -------------- | ---------------- | -------------------------------- |
| `id`           | varchar(255) PK  | Session ID (64 char hex)         |
| `user_id`      | bigint nullable  | FK -> users.id                   |
| `ip_address`   | varchar(45)      | IP address                       |
| `user_agent`   | text             | Browser user agent               |
| `payload`      | longText         | Serialized session data          |
| `last_activity`| int              | Timestamp last activity          |

#### complaints

| Kolom           | Tipe            | Keterangan                                |
| --------------- | --------------- | ----------------------------------------- |
| `id`            | bigint (PK)     | Auto-increment                            |
| `ticket`        | varchar(22) unique | Format: `CTG-XXXXX` (generated)        |
| `tracking_code` | varchar(6) unique | Code 6 karakter untuk tracking publik   |
| `category_id`   | bigint FK       | FK -> categories.id                       |
| `name`          | varchar(120)    | Nama pelapor (atau "Anonim")              |
| `phone`         | varchar(20)     | Telepon pelapor                           |
| `email`         | varchar(120)    | Email pelapor                             |
| `address`       | varchar(255)    | Alamat pelapor                            |
| `is_anonymous`  | boolean         | Apakah pengaduan anonim                   |
| `title`         | varchar(190)    | Judul pengaduan                           |
| `description`   | text            | Deskripsi detail                          |
| `location`      | varchar(255)    | Lokasi kejadian                           |
| `status`        | varchar(20)     | `SUBMITTED`, `VERIFIED`, `PROCESSING`, `COMPLETED`, `REJECTED` |
| `submitted_at`  | timestamp       | Waktu pengaduan diajukan                  |
| `created_at`    | timestamp       | Waktu record dibuat                       |
| `updated_at`    | timestamp       | Waktu record diupdate                     |

#### complaint_histories

| Kolom          | Tipe            | Keterangan                       |
| -------------- | --------------- | -------------------------------- |
| `id`           | bigint (PK)     | Auto-increment                   |
| `complaint_id` | bigint FK       | FK -> complaints.id (cascade)    |
| `status`       | varchar(20)     | Status saat itu                  |
| `note`         | text nullable   | Catatan admin                    |
| `admin_id`     | bigint nullable | FK -> users.id (null on delete)  |
| `changed_at`   | timestamp       | Waktu perubahan                  |

#### complaint_files

| Kolom          | Tipe            | Keterangan                       |
| -------------- | --------------- | -------------------------------- |
| `id`           | bigint (PK)     | Auto-increment                   |
| `complaint_id` | bigint FK       | FK -> complaints.id (cascade)    |
| `type`         | varchar(20)     | `evidence` atau `follow_up`      |
| `path`         | varchar(255)    | Path file di storage             |
| `mime`         | varchar(60)     | MIME type file                   |
| `size`         | unsigned int    | Ukuran file dalam bytes          |

#### categories

| Kolom        | Tipe            | Keterangan                       |
| ------------ | --------------- | -------------------------------- |
| `id`         | bigint (PK)     | Auto-increment                   |
| `name`       | varchar(255)    | Nama kategori                    |
| `slug`       | varchar(255) unique | URL-friendly identifier       |
| `is_active`  | boolean         | Aktif atau tidak                 |

#### info_requests

| Kolom           | Tipe            | Keterangan                                |
| --------------- | --------------- | ----------------------------------------- |
| `id`            | bigint (PK)     | Auto-increment                            |
| `ticket`        | varchar(255) unique | Format: `INF-XXXXX`                    |
| `tracking_code` | varchar(6) unique | Code 6 karakter untuk tracking publik   |
| `name`          | varchar(255)    | Nama pemohon                              |
| `email`         | varchar(255)    | Email pemohon                             |
| `phone`         | varchar(255)    | Telepon pemohon                           |
| `request_type`  | varchar(255)    | Jenis permohonan                          |
| `details`       | text            | Detail permohonan                         |
| `status`        | varchar(20)     | `SUBMITTED`, `PROCESSING`, `COMPLETED`, `REJECTED` |
| `submitted_at`  | timestamp       | Waktu permohonan diajukan                 |
| `handled_by`    | bigint nullable | FK -> users.id (admin yang menangani)      |

#### info_request_histories

| Kolom             | Tipe            | Keterangan                       |
| ----------------- | --------------- | -------------------------------- |
| `id`              | bigint (PK)     | Auto-increment                   |
| `info_request_id` | bigint FK       | FK -> info_requests.id (cascade) |
| `status`          | varchar(20)     | Status saat itu                  |
| `note`            | varchar(2000)   | Catatan admin                    |
| `admin_id`        | bigint nullable | FK -> users.id (null on delete)  |
| `changed_at`      | timestamp       | Waktu perubahan                  |
| `content_link`    | varchar(255)    | Link ke konten terkait           |

#### info_request_files

| Kolom             | Tipe            | Keterangan                       |
| ----------------- | --------------- | -------------------------------- |
| `id`              | bigint (PK)     | Auto-increment                   |
| `info_request_id` | bigint FK       | FK -> info_requests.id (cascade) |
| `type`            | varchar(20)     | `follow_up`                      |
| `path`            | varchar(255)    | Path file di storage             |
| `mime`            | varchar(60)     | MIME type file                   |
| `size`            | unsigned int    | Ukuran file dalam bytes          |

#### messages

| Kolom       | Tipe         | Keterangan                       |
| ----------- | ------------ | -------------------------------- |
| `id`        | bigint (PK)  | Auto-increment                   |
| `name`      | varchar(255) | Nama pengirim                    |
| `email`     | varchar(255) | Email pengirim                   |
| `subject`   | varchar(255) | Subjek pesan                     |
| `message`   | text         | Isi pesan                        |
| `is_read`   | boolean      | Sudah dibaca admin atau belum    |

#### audit_logs

| Kolom        | Tipe            | Keterangan                       |
| ------------ | --------------- | -------------------------------- |
| `id`         | bigint (PK)     | Auto-increment                   |
| `admin_id`   | bigint nullable | FK -> users.id (null on delete)  |
| `action`     | varchar(40)     | `login`, `logout`, `create`, `update`, `delete`, `status_change` |
| `entity_type`| varchar(60)     | Model name (misal `Complaint`)   |
| `entity_id`  | varchar(40)     | ID record                        |
| `details`    | json nullable   | Detail tambahan                  |
| `ip`         | varchar(45)     | IP address                       |

#### posts (Berita)

| Kolom          | Tipe            | Keterangan                       |
| -------------- | --------------- | -------------------------------- |
| `id`           | bigint (PK)     | Auto-increment                   |
| `title`        | varchar(255)    | Judul berita                     |
| `slug`         | varchar(255) unique | URL-friendly identifier       |
| `excerpt`      | varchar(300)    | Ringkasan singkat                |
| `body`         | text            | Konten berita (HTML/Markdown)    |
| `cover_image`  | varchar(255)    | Path gambar cover                |
| `cover_credit` | varchar(255)    | Kredit gambar                    |
| `is_published` | boolean         | Status publikasi                 |
| `published_at` | timestamp       | Waktu dipublikasikan             |
| `created_by`   | bigint nullable | FK -> users.id                   |

#### agendas

| Kolom          | Tipe            | Keterangan                       |
| -------------- | --------------- | -------------------------------- |
| `id`           | bigint (PK)     | Auto-increment                   |
| `title`        | varchar(255)    | Judul agenda                     |
| `description`  | text nullable   | Deskripsi                        |
| `location`     | varchar(255)    | Lokasi                           |
| `starts_at`    | datetime        | Waktu mulai                      |
| `ends_at`      | datetime        | Waktu selesai                    |
| `is_published` | boolean         | Status publikasi                 |
| `created_by`   | bigint nullable | FK -> users.id                   |

#### galleries

| Kolom          | Tipe            | Keterangan                       |
| -------------- | --------------- | -------------------------------- |
| `id`           | bigint (PK)     | Auto-increment                   |
| `caption`      | varchar(255)    | Deskripsi singkat                |
| `image`        | varchar(255)    | Path gambar                      |
| `credit`       | varchar(255)    | Kredit fotografer                |
| `is_published` | boolean         | Status publikasi                 |
| `created_by`   | bigint nullable | FK -> users.id                   |

#### services (Layanan)

| Kolom            | Tipe            | Keterangan                       |
| ---------------- | --------------- | -------------------------------- |
| `id`             | bigint (PK)     | Auto-increment                   |
| `name`           | varchar(255)    | Nama layanan                     |
| `slug`           | varchar(255) unique | URL-friendly identifier       |
| `description`    | text            | Deskripsi layanan                |
| `requirements`   | text nullable   | Persyaratan                      |
| `procedure`      | text nullable   | Prosedur                         |
| `estimated_time` | varchar(255)    | Estimasi waktu                   |
| `form_url`       | varchar(255)    | URL formulir online (opsional)   |
| `is_active`      | boolean         | Status aktif                     |

#### settings

| Kolom        | Tipe         | Keterangan                       |
| ------------ | ------------ | -------------------------------- |
| `id`         | bigint (PK)  | Auto-increment                   |
| `key`        | varchar unique | Key pengaturan (misal `tentang`, `alamat`) |
| `value`      | longText     | Nilai pengaturan                 |

#### officials (Pejabat)

| Kolom          | Tipe            | Keterangan                       |
| -------------- | --------------- | -------------------------------- |
| `id`           | bigint (PK)     | Auto-increment                   |
| `name`         | varchar(255)    | Nama pejabat                     |
| `position`     | varchar(255)    | Jabatan                          |
| `photo`        | varchar(255)    | Path foto                        |
| `village_id`   | bigint nullable | FK -> villages.id                |
| `sort_order`   | unsigned int    | Urutan tampil                    |
| `is_published` | boolean         | Status publikasi                 |
| `created_by`   | bigint nullable | FK -> users.id                   |

#### sliders (Banner)

| Kolom          | Tipe            | Keterangan                       |
| -------------- | --------------- | -------------------------------- |
| `id`           | bigint (PK)     | Auto-increment                   |
| `title`        | varchar(255)    | Judul (opsional)                 |
| `image`        | varchar(255)    | Path gambar                      |
| `link_url`     | varchar(255)    | URL tujuan (opsional)            |
| `sort_order`   | unsigned int    | Urutan tampil                    |
| `is_published` | boolean         | Status publikasi                 |
| `created_by`   | bigint nullable | FK -> users.id                   |

#### villages (Kelurahan)

| Kolom          | Tipe            | Keterangan                       |
| -------------- | --------------- | -------------------------------- |
| `id`           | bigint (PK)     | Auto-increment                   |
| `name`         | varchar(255)    | Nama kelurahan                   |
| `leader_name`  | varchar(255)    | Nama lurah                       |
| `photo`        | varchar(255)    | Path foto                        |
| `description`  | varchar(500)    | Deskripsi singkat                |
| `sort_order`   | unsigned int    | Urutan tampil                    |
| `is_published` | boolean         | Status publikasi                 |
| `created_by`   | bigint nullable | FK -> users.id                   |

#### ppid_documents

| Kolom          | Tipe            | Keterangan                       |
| -------------- | --------------- | -------------------------------- |
| `id`           | bigint (PK)     | Auto-increment                   |
| `title`        | varchar(255)    | Judul dokumen                    |
| `category`     | varchar(255)    | Kategori dokumen                 |
| `file_path`    | varchar(255)    | Path file                        |
| `is_published` | boolean         | Status publikasi                 |
| `created_by`   | bigint nullable | FK -> users.id                   |

---

## 5. Struktur Folder

```
ctg-trk/
|
+-- app/
|   +-- Enums/
|   |   +-- UserRole.php                 # Enum 3 role: super_admin, admin, user
|   |
|   +-- Http/
|   |   +-- Controllers/
|   |   |   +-- Auth/
|   |   |   |   +-- AuthenticatedSessionController.php  # Login/logout handler
|   |   |   |   +-- ConfirmablePasswordController.php   # Password confirmation
|   |   |   +-- Controller.php           # Base controller
|   |   +-- Middleware/
|   |   |   +-- EnsureNotUserRole.php     # Blok role 'user' dari akses admin modul
|   |   |   +-- EnsureSuperAdmin.php      # Hanya izinkan super_admin
|   |   |   +-- HandleInertiaRequests.php # Share auth.user + flash + services ke frontend
|   |   +-- Requests/
|   |       +-- Auth/
|   |           +-- LoginRequest.php      # Validasi + autentikasi + rate limit login
|   |
|   +-- Models/
|   |   +-- User.php                      # User model (role, auditLogs relasi)
|   |   +-- AuditLog.php                  # Audit trail model (static record())
|   |
|   +-- Modules/
|   |   +-- Admin/
|   |   |   +-- Http/Controllers/
|   |   |       +-- DashboardController.php      # Dashboard admin (cached 60s)
|   |   |       +-- StatisticsController.php     # Halaman statistik (charts + tabel)
|   |   |       +-- ComplaintAdminController.php # CRUD pengaduan admin
|   |   |       +-- InfoRequestAdminController.php # CRUD info request admin
|   |   |       +-- MessageAdminController.php   # Kelola pesan masuk
|   |   |       +-- CategoryController.php       # CRUD kategori pengaduan
|   |   |       +-- PostAdminController.php      # CRUD berita
|   |   |       +-- AgendaAdminController.php    # CRUD agenda
|   |   |       +-- GalleryAdminController.php   # CRUD galeri
|   |   |       +-- ServiceAdminController.php   # CRUD layanan
|   |   |       +-- OfficialAdminController.php  # CRUD pejabat
|   |   |       +-- SliderAdminController.php    # CRUD slider banner
|   |   |       +-- VillageAdminController.php   # CRUD kelurahan
|   |   |       +-- PpidDocumentAdminController.php # CRUD dokumen PPID
|   |   |       +-- ProfileAdminController.php   # Profil & pengaturan site
|   |   |       +-- UserAdminController.php      # Manajemen users (super_admin only)
|   |   |       +-- AuditLogController.php       # Log audit (read-only)
|   |   |
|   |   +-- Cms/
|   |   |   +-- Http/Controllers/
|   |   |   |   +-- CmsPublicController.php  # Halaman publik (profil, layanan, informasi, kontak)
|   |   |   +-- Models/
|   |   |       +-- Post.php             # Berita
|   |   |       +-- Agenda.php           # Agenda kegiatan
|   |   |       +-- Gallery.php          # Galeri foto
|   |   |       +-- Service.php          # Layanan publik
|   |   |       +-- Setting.php          # Pengaturan site (key-value)
|   |   |       +-- Official.php         # Pejabat
|   |   |       +-- Slider.php           # Slider banner
|   |   |       +-- Village.php          # Kelurahan
|   |   |       +-- PpidDocument.php     # Dokumen PPID
|   |   |       +-- Message.php          # Pesan masuk dari kontak
|   |   |
|   |   +-- Complaint/
|   |   |   +-- Enums/
|   |   |   |   +-- ComplaintStatus.php  # SUBMITTED/VERIFIED/PROCESSING/COMPLETED/REJECTED
|   |   |   +-- Http/Controllers/
|   |   |   |   +-- ComplaintController.php  # Form buat pengaduan + tracking publik
|   |   |   +-- Models/
|   |   |   |   +-- Complaint.php         # Model utama + relasi histories/files/category
|   |   |   |   +-- ComplaintHistory.php  # Riwayat perubahan status
|   |   |   |   +-- ComplaintFile.php     # File bukti & tindak lanjut
|   |   |   |   +-- Category.php          # Kategori pengaduan
|   |   |   +-- Support/
|   |   |       +-- TicketGenerator.php   # Generate ticket CTG-XXXXX
|   |   |
|   |   +-- InfoRequest/
|   |   |   +-- Enums/
|   |   |   |   +-- InfoRequestStatus.php # SUBMITTED/PROCESSING/COMPLETED/REJECTED
|   |   |   +-- Http/Controllers/
|   |   |   |   +-- InfoRequestController.php  # Form permohonan info + tracking publik
|   |   |   +-- Models/
|   |   |   |   +-- InfoRequest.php       # Model utama + relasi histories/files
|   |   |   |   +-- InfoRequestHistory.php # Riwayat perubahan status
|   |   |   |   +-- InfoRequestFile.php   # File tindak lanjut
|   |   |   +-- Support/
|   |   |       +-- TicketGenerator.php   # Generate ticket INF-XXXXX
|   |   |
|   |   +-- Content/
|   |       +-- Http/Controllers/
|   |           +-- PageController.php    # Landing page (home) controller
|   |
|   +-- Providers/
|   |   +-- AppServiceProvider.php        # Rate limiter definitions
|   |
|   +-- Support/
|       +-- helpers.php                   # Custom helper functions
|
+-- config/
|   +-- app.php                          # Timezone, locale
|   +-- auth.php                         # Auth guards (web, session, User model)
|   +-- cache.php                        # Cache config (default: redis)
|   +-- database.php                     # DB connections (mysql, redis)
|   +-- filesystems.php                  # Disk config (public storage)
|   +-- logging.php                      # Log channels
|   +-- mail.php                         # Mail config
|   +-- queue.php                        # Queue config (default: database)
|   +-- services.php                     # Third-party services
|   +-- session.php                      # Session config (driver: database)
|
+-- database/
|   +-- factories/
|   |   +-- UserFactory.php              # Fake user data
|   |   +-- ComplaintFactory.php         # Fake complaint data
|   |   +-- CategoryFactory.php          # Fake category data
|   |
|   +-- migrations/                      # 25 migration files
|   |   +-- 0001_01_01_000000_create_users_table.php
|   |   +-- 0001_01_01_000001_create_cache_table.php
|   |   +-- 0001_01_01_000002_create_jobs_table.php
|   |   +-- 2026_08_18_000001_create_categories_table.php
|   |   +-- 2026_08_18_000002_create_complaints_table.php
|   |   +-- 2026_08_18_000003_create_complaint_histories_table.php
|   |   +-- 2026_08_18_000004_create_complaint_files_table.php
|   |   +-- 2026_08_18_000005_create_audit_logs_table.php
|   |   +-- 2026_08_18_100001_create_posts_table.php
|   |   +-- 2026_08_18_100002_create_agendas_table.php
|   |   +-- 2026_08_18_100003_create_galleries_table.php
|   |   +-- 2026_08_18_100004_create_services_table.php
|   |   +-- 2026_08_18_100005_create_settings_table.php
|   |   +-- 2026_08_18_120000_add_role_to_users_table.php
|   |   +-- 2026_08_18_120001_add_created_by_to_services_table.php
|   |   +-- 2026_08_19_000001_create_officials_table.php
|   |   +-- 2026_08_19_000002_create_sliders_table.php
|   |   +-- 2026_08_19_000003_create_villages_table.php
|   |   +-- 2026_08_19_000004_create_ppid_documents_table.php
|   |   +-- 2026_08_19_000005_create_messages_table.php
|   |   +-- 2026_08_19_000006_create_info_requests_table.php
|   |   +-- 2026_08_19_000007_create_info_request_histories_table.php
|   |   +-- 2026_08_19_000008_add_village_id_to_officials_table.php
|   |   +-- 2026_08_20_000001_add_content_link_to_info_request_histories_table.php
|   |   +-- 2026_08_20_000002_create_info_request_files_table.php
|   |
|   +-- seeders/
|       +-- DatabaseSeeder.php           # Seed: 3 users, 7 categories, settings, 4 services, 3 berita, 3 agenda, 4 galeri
|
+-- public/
|   +-- storage/                         # Symlink ke storage/app/public (foto, file)
|
+-- resources/
|   +-- css/
|   |   +-- app.css                      # Tailwind v4 imports + design tokens + custom animations
|   |
|   +-- js/
|   |   +-- app.tsx                      # Inertia app bootstrap (createInertiaApp + page resolution)
|   |   +-- bootstrap.ts                 # Axios/window setup (bawaan Laravel)
|   |   |
|   |   +-- Layouts/
|   |   |   +-- AdminLayout.tsx           # Admin layout: collapsible sidebar + topbar + toast provider
|   |   |   +-- PublicLayout.tsx          # Public layout: navbar + footer + splash + page transition
|   |   |
|   |   +-- Pages/
|   |   |   +-- Auth/
|   |   |   |   +-- Login.tsx            # Halaman login admin
|   |   |   |
|   |   |   +-- Admin/
|   |   |   |   +-- Dashboard.tsx         # Dashboard admin (KPI + pie chart + tabel)
|   |   |   |   +-- Statistics.tsx        # Statistik (charts + tabel + pagination)
|   |   |   |   +-- Messages.tsx          # Pesan masuk
|   |   |   |   +-- Complaints/
|   |   |   |   |   +-- Index.tsx         # Daftar pengaduan
|   |   |   |   |   +-- Show.tsx          # Detail pengaduan + timeline
|   |   |   |   +-- InfoRequests/
|   |   |   |   |   +-- Index.tsx         # Daftar permohonan info
|   |   |   |   |   +-- Show.tsx          # Detail permohonan info + timeline
|   |   |   |   +-- Categories/
|   |   |   |   |   +-- Index.tsx         # CRUD kategori
|   |   |   |   +-- Users/
|   |   |   |   |   +-- Index.tsx         # Manajemen users
|   |   |   |   +-- AuditLogs/
|   |   |   |   |   +-- Index.tsx         # Log audit
|   |   |   |   +-- Content/
|   |   |   |       +-- Posts.tsx         # CRUD berita
|   |   |   |       +-- Agendas.tsx       # CRUD agenda
|   |   |   |       +-- Galleries.tsx     # CRUD galeri
|   |   |   |       +-- Services.tsx      # CRUD layanan
|   |   |   |       +-- Officials.tsx     # CRUD pejabat
|   |   |   |       +-- Sliders.tsx       # CRUD slider
|   |   |   |       +-- Villages.tsx      # CRUD kelurahan
|   |   |   |       +-- PpidDocuments.tsx # CRUD dokumen PPID
|   |   |   |       +-- Profile.tsx       # Profil & pengaturan
|   |   |   |
|   |   |   +-- Home.tsx                  # Landing page (splash + hero + fitur + kelurahan + pengaduan selesai)
|   |   |   +-- Profile.tsx               # Profil kecamatan
|   |   |   +-- Information.tsx           # Informasi (berita, agenda, galeri, dokumen)
|   |   |   +-- Contact.tsx               # Kontak kami
|   |   |   +-- Formulir.tsx              # Formulir PPID
|   |   |   +-- Privacy.tsx               # Kebijakan privasi
|   |   |   +-- Sp4nLapor.tsx             # SP4N-LAPOR
|   |   |   |
|   |   |   +-- Pengaduan/
|   |   |   |   +-- Create.tsx            # Form buat pengaduan
|   |   |   |   +-- Success.tsx           # Halaman sukses
|   |   |   |   +-- Check.tsx             # Tracking status pengaduan
|   |   |   |
|   |   |   +-- PermohonanInfo/
|   |   |   |   +-- Create.tsx            # Form permohonan info
|   |   |   |   +-- Success.tsx           # Halaman sukses
|   |   |   |   +-- Check.tsx             # Tracking status permohonan info
|   |   |   |
|   |   |   +-- Informasi/
|   |   |       +-- BeritaIndex.tsx       # Daftar berita
|   |   |       +-- BeritaShow.tsx        # Detail berita
|   |   |       +-- AgendaIndex.tsx       # Daftar agenda
|   |   |       +-- GaleriIndex.tsx       # Galeri (carousel)
|   |   |       +-- PpidDocuments.tsx     # Dokumen PPID
|   |   |
|   |   +-- components/
|   |   |   +-- AdminPagination.tsx       # Pagination shadcn bridge
|   |   |   +-- AdminSearch.tsx           # Search instant (client-side filter)
|   |   |   +-- BackNav.tsx               # Breadcrumb + tombol kembali
|   |   |   +-- CameraCapture.tsx         # Dialog camera capture (kamera HP)
|   |   |   +-- ComplaintForm.tsx         # Form pengaduan (shared create + edit)
|   |   |   +-- FileThumb.tsx             # Thumbnail gambar / chip file
|   |   |   +-- GalleryCarousel.tsx       # Carousel galeri (embla + auto-play)
|   |   |   +-- ImageAccordion.tsx        # Horizontal accordion untuk kelurahan
|   |   |   +-- StatusBadge.tsx           # Badge status (neutral/info/warning/success/danger)
|   |   |   +-- StatusTimeline.tsx        # Timeline tracking (shared pengaduan + info request)
|   |   |   +-- ToastProvider.tsx         # Toast notification (custom createToastManager)
|   |   |   |
|   |   |   +-- ui/                       # Base UI + shadcn components
|   |   |   |   +-- button.tsx
|   |   |   |   +-- card.tsx
|   |   |   |   +-- chart.tsx
|   |   |   |   +-- confirm-delete.tsx
|   |   |   |   +-- dialog.tsx
|   |   |   |   +-- dropdown-menu.tsx
|   |   |   |   +-- infinite-grid.tsx
|   |   |   |   +-- input.tsx
|   |   |   |   +-- label.tsx
|   |   |   |   +-- masonry-grid.tsx
|   |   |   |   +-- navigation-menu.tsx
|   |   |   |   +-- pagination.tsx
|   |   |   |   +-- select.tsx
|   |   |   |   +-- skeleton.tsx
|   |   |   |   +-- table.tsx
|   |   |   |   +-- tabs.tsx
|   |   |   |   +-- textarea.tsx
|   |   |   |   +-- carousel.tsx
|   |   |   |   +-- alert.tsx
|   |   |   |   +-- avatar.tsx
|   |   |   |   +-- badge.tsx
|   |   |   |   +-- separator.tsx
|   |   |   |
|   |   |   +-- reui/                     # reui registry components
|   |   |       +-- badge.tsx
|   |   |       +-- stepper.tsx
|   |   |       +-- timeline.tsx
|   |   |
|   |   +-- lib/
|   |   |   +-- utils.ts                 # cn() helper (clsx + tailwind-merge)
|   |   |
|   |   +-- types/
|   |       +-- global.d.ts              # Global type declarations
|   |       +-- index.d.ts               # Module declarations
|   |       +-- vite-env.d.ts            # Vite environment types
|   |
|   +-- views/
|       +-- app.blade.php                # Inertia root template (div#app + Vite assets)
|
+-- routes/
|   +-- web.php                          # Semua routes: public + admin + auth
|   +-- auth.php                         # Login/logout routes (guest + throttle)
|   +-- console.php                      # Artisan console commands
|
+-- storage/
|   +-- app/public/                      # Public storage (symlinked)
|       +-- cms/                         # Gambar CMS (logo, foto kantor, slider)
|       +-- complaints/evidence/         # Bukti pengaduan
|       +-- complaints/follow-ups/       # Tindak lanjut pengaduan
|       +-- info-requests/follow-ups/    # Tindak lanjut permohonan info
|
+-- tests/
|   +-- Feature/
|       +-- *Test.php                    # 72 tests (Pest, RefreshDatabase + seed)
|
+-- .env                                 # Environment variables
+-- composer.json                        # PHP dependencies
+-- package.json                         # Node.js dependencies
+-- vite.config.js                       # Vite config
+-- tsconfig.json                        # TypeScript config
+-- phpunit.xml                          # PHPUnit/Pest config
+-- AGENTS.md                            # AI agent instructions
+-- CTG.MD                               # Dokumentasi ini
```

---

## 6. Konfigurasi Penting

### Redis

```
CACHE_STORE=redis
REDIS_CLIENT=phpredis
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
```

**Penggunaan**:
- **Cache Dashboard**: `Cache::remember('admin.dashboard.statistics', 60)` -- 10+ query aggregate di-cache 60 detik
- **Rate Limiting**: 5 limiter (login, complaint, tracking, message, info-request) per IP/email
- **Cache Invalidation**: 7 model auto-forget saat save/delete (Complaint, InfoRequest, Village, Official, Message, Slider, PpidDocument)

### Session

```
SESSION_DRIVER=database
SESSION_LIFETIME=30
```

Session disimpan di tabel `sessions` (MySQL), bukan Redis/file.

### Queue

```
QUEUE_CONNECTION=database
```

Queue jobs disimpan di tabel `jobs` (MySQL). Belum ada background job yang dijalankan aktif.

### File Storage

File publik (foto, gambar, dokumen) disimpan di `storage/app/public/` dan diakses via symlink `public/storage/`. Permission: `chmod 777` untuk local dev (PHP-FPM user `apache`).

### Rate Limiting

| Key           | Limit        | Scope          |
| ------------- | ------------ | -------------- |
| `login`       | 5/menit      | per email + IP |
| `complaint`   | 3/menit      | per IP         |
| `tracking`    | 10/menit     | per IP         |
| `message`     | 3/menit      | per IP         |
| `info-request`| 3/menit      | per IP         |

### Testing

```
php artisan test          # 72 tests, SQLite :memory:, CACHE_STORE=array
npm run build             # tsc && vite build
```

---

## 7. Akun Default (Seeder)

| Role         | Email                                    | Password                          |
| ------------ | ---------------------------------------- | --------------------------------- |
| Super Admin  | admin@kecamatan-tarakan-tengah.go.id     | Admin-TarakanTengah-2026          |
| Admin        | petugas@kecamatan-tarakan-tengah.go.id   | Petugas-TarakanTengah-2026        |
| User         | kontributor@kecamatan-tarakan-tengah.go.id | Kontributor-TarakanTengah-2026  |

---

## 8. Halaman Publik

| Route                     | Halaman                | Keterangan                           |
| ------------------------- | ---------------------- | ------------------------------------ |
| `/`                       | Home                   | Splash + hero + fitur + kelurahan + pengaduan selesai |
| `/profil`                 | Profil                 | Tentang kecamatan                     |
| `/profil/kelurahan`       | Profil Kelurahan       | Image accordion 5 kelurahan          |
| `/layanan`                | Layanan                | Daftar layanan publik                 |
| `/layanan/{slug}`         | Detail Layanan         | Detail satu layanan                   |
| `/informasi`              | Informasi              | Ringkasan informasi                   |
| `/informasi/berita`       | Berita                 | Daftar berita                         |
| `/informasi/berita/{slug}`| Detail Berita          | Isi berita lengkap                    |
| `/informasi/agenda`       | Agenda                 | Daftar agenda kegiatan                |
| `/informasi/galeri`       | Galeri                 | Galeri foto (carousel)                |
| `/informasi/dokumen`      | Dokumen PPID           | Daftar dokumen PPID                   |
| `/kontak`                 | Kontak Kami            | Form kontak + maps                    |
| `/formulir`               | Formulir PPID          | Form permohonan informasi publik      |
| `/ppid`                   | PPID                   | Profil PPID                           |
| `/privasi`                | Kebijakan Privasi      | Kebijakan privasi                     |
| `/sp4n`                   | SP4N-LAPOR             | Panduan SP4N-LAPOR                    |
| `/pengaduan/buat`         | Buat Pengaduan         | Form pengaduan publik                 |
| `/pengaduan/cek`          | Cek Pengaduan          | Tracking status pengaduan             |
| `/permohonan-info`        | Buat Permohonan Info   | Form permohonan info publik           |
| `/permohonan-info/cek`    | Cek Permohonan Info    | Tracking status permohonan info       |
| `/login`                  | Login Admin            | Halaman login admin                   |

---

## 9. Halaman Admin

| Route                        | Halaman                | Akses               |
| ---------------------------- | ---------------------- | ------------------- |
| `/admin/dashboard`           | Dashboard              | Semua role          |
| `/admin/statistik`           | Statistik              | Super Admin + Admin |
| `/admin/pengaduan`           | Daftar Pengaduan       | Super Admin + Admin |
| `/admin/pengaduan/{id}`      | Detail Pengaduan       | Super Admin + Admin |
| `/admin/permohonan-info`     | Daftar Info Request    | Super Admin + Admin |
| `/admin/permohonan-info/{id}`| Detail Info Request    | Super Admin + Admin |
| `/admin/pesan`               | Pesan Masuk            | Super Admin + Admin |
| `/admin/kategori`            | Kategori               | Super Admin + Admin |
| `/admin/berita`              | Berita                 | Semua role          |
| `/admin/agenda`              | Agenda                 | Semua role          |
| `/admin/galeri`              | Galeri                 | Semua role          |
| `/admin/layanan`             | Layanan                | Semua role          |
| `/admin/pejabat`             | Pejabat                | Semua role          |
| `/admin/slider`              | Slider Banner          | Semua role          |
| `/admin/kelurahan`           | Kelurahan              | Semua role          |
| `/admin/dokumen-ppid`        | Dokumen PPID           | Semua role          |
| `/admin/profil-pengaturan`   | Profil & Pengaturan    | Semua role (update: Super Admin) |
| `/admin/users`               | Manajemen Users        | Lihat: semua / CRUD: Super Admin |
| `/admin/audit-log`           | Audit Log              | Semua role          |

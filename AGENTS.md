# AGENTS.md — Kecamatan Tarakan Tengah (Laravel + Inertia)

Konvensi dan status kerja untuk agen AI. Baca ini di awal sesi.

## Verifikasi (wajib setelah mengubah kode)
- `php artisan test` — saat ini 72/72 lulus (243 assertions)
- `npm run build` — `tsc && vite build`, harus lulus tanpa error tipe
- `php artisan migrate --force` — jalankan sebelum test bila ada migrasi baru
- E2E CDP: `php artisan serve --port=8123` + `/usr/bin/chromium-browser --headless=new --no-sandbox --disable-gpu --remote-debugging-port=9224`; buka target via `http://127.0.0.1:9224/json`. Catatan CDP: `id` command harus integer (bukan string), key Map pakai angka. React input: native setter kadang gagal → pakai `Input.insertText`. `pkill` menggantung shell → kill PID langsung.
- Jangan jalankan `php artisan test` paralel dengan `npm run build` (race manifest Vite).

## Izin & Lingkungan
- PHP-FPM berjalan sebagai user `apache`, pemilik `storage/app/public`. CLI (`nayaka`) TIDAK bisa menulis/hapus di `storage/app/public`, tapi bisa tulis DB MySQL (`ctgtrk`).
- Tes pakai `Storage::fake('public')`. Untuk seed/E2E: arahkan `path` file ke file apache yang sudah ada & world-readable (mis. `cms/kantor-kecamatan.jpg`), jangan copy file via CLI.
- Komunikasi user: Bahasa Indonesia. User minta penjelasan sederhana + sketsa visual sebelum eksekusi.

## Konvensi Desain
- Token (`resources/css/app.css`): `--color-primary #0f5c5e`, `--color-on-primary #ffffff`, `--color-primary-dark #0b3f43`, `--color-warning #a66a00`, `--color-warning-bg #fff4d8`, `--color-success #287a4b`, `--color-danger #b43b3b`, `--color-info #2e6f9e`.
- Token tipografi `font-h1`/`text-h1` TIDAK didefinisikan → ikuti konvensi halaman existing (`text-[28px] font-bold`, `rounded-[12px]`, pill `rounded-full bg-primary text-on-primary`).
- Alias `@/*` → `resources/js/*`. Tailwind v4. `components.json` punya `registries @reui`.
- Stepper reui: `resources/js/components/reui/stepper.tsx` (Base UI). Jangan tambah dependency npm tanpa kebutuhan.
- Gaya file: tanpa komentar kecuali diminta; `ponytail:` comment untuk simplifikasi disengaja.

## Struktur Modul & Pola
- Modules: `app/Modules/{Complaint,InfoRequest,Cms}/...`. Controller admin di `app/Modules/Admin/Http/Controllers/`.
- Status: `ComplaintStatus`, `InfoRequestStatus` (SUBMITTED/PROCESSING/COMPLETED/REJECTED) + enum `label()/tone()/ordered()`.
- Pola bukti/berkas tindak lanjut (duplikat untuk Complaint & InfoRequest): tabel `*_files` (FK cascade, `type`='follow_up', `path`, `mime`, `size`), model fillable + `url() = asset('storage/'.$path)`, relasi `files()` + `followUpFiles()`, validasi `files` array max 5, `files.*` file `mimes:...` max 5120, simpan ke `<modul>/follow-ups` disk public, guard gagal simpan (`store() === false`).
- Komponen bersama: `resources/js/components/FileThumb.tsx` (gambar→thumbnail 160×96 + overlay "Perbesar"; lain→chip link FileUp).
- Tracking publik: timeline pakai `order` label tetap + `histories.find()`; kirim `follow_ups` (url, name=basename, is_image) dari controller `check()`.
- Admin `show()`/`updateStatus` di controller admin; halaman di `resources/js/Pages/Admin/**`.
- Tes di `tests/Feature/*Test.php` (Pest, `RefreshDatabase` + `seed()`).

## State Task (session terakhir)
Selesai & terverifikasi:
1. **SP4N-LAPOR** — route `/sp4n`, `CmsPublicController::sp4n()` (konten statis, tanpa props), nav "SP4N-LAPOR", halaman `Sp4nLapor.tsx` (2 panel stTask CTG : 
Catatan untuk CTG 
-update style checkbox di landing page


super admin bisa melakukan semua 
admin bisa melakukan seperti yang dilakukan super admin, namun tidak bisa melakukan manajemen pengguna, dan tidak bisa menghapus apapun


ui/ux 
-accordion
-breadchumb
-toast
 

jika memungkinkan, di galeri nanti saat di tampilkan bisa menampilkan gambar dan juga link untuk mengeksplor suatu daerah, yang mengarah ke halaman yang nanti ditentukan

perbaiki button pagination epper ditumpuk vertikal, CTA hero → https://www.lapor.go.id tab baru, FAQ `<details>`, kontak statis). Tes `get('/sp4n')`.
2. **Fix tracking pengaduan** — `is_image` di follow_ups, `FollowUpFile` thumbnail + `break-words` + `min-w-0`.
3. **content_link permohonan info** — kolom `info_request_histories.content_link`, input di admin saat PROCESSING, tampil sebagai link di timeline (admin & publik).
4. **Upload berkas tindak lanjut permohonan info** — tabel `info_request_files` (migrasi `2026_08_20_000002`), model `InfoRequestFile`, `follow_ups` di check/show, form Proses admin bisa link+file, seksi "Berkas Tindak Lanjut" di tracking publik. Link & file boleh bersamaan.
5. **Breadcrumb + tombol Kembali** — `resources/js/components/BackNav.tsx`, dirender sekali di `PublicLayout` (dalam `<main>` sebelum children), otomatis di semua halaman kecuali `/`. Tombol "Kembali" pakai `sessionStorage['ctg.prev']` (di-track tiap mount via useEffect, termasuk Beranda); prev ada → `history.back()`, kosong → `router.visit('/')`. Breadcrumb dari peta URL (`trailFor`). Build OK; CDP: internal back & fallback Beranda terverifikasi.
6. **Search instan di admin** — komponen `resources/js/components/AdminSearch.tsx` (input + ikon Search); filter di browser (`trim().toLowerCase().includes`) tanpa ubah controller/props/pagination, dipasang di 10 halaman admin: Pejabat, Slider Banner, Kelurahan, Dokumen PPID, Agenda, Galeri, Layanan, Users, Kategori, Berita (title/slug/author). Baris kosong "Tidak ada data untuk …" saat hasil nol. Pengaduan/Permohonan Info/Pesan/AuditLog/Berita tidak diubah (sudah/server-side). Build OK; CDP login super admin (admin@kecamatan-tarakan-tengah.go.id / Admin-TarakanTengah-2026, route login `/login`) terverifikasi di 9 halaman.
7. **Navbar landing page fixes** — 3 fix: (a) Trigger hover color → `hover:bg-primary hover:text-on-primary` di `navigationMenuTriggerStyle()` — semua 7 items (Beranda, Profil, Layanan, Informasi, PPID, SP4N-LAPOR, Kontak Kami) berubah teal bg + putih text saat hover. (b) Info Layanan grandchild dropdown → Portal approach via `ReactDOM.createPortal()` ke `document.body` dengan `GrandchildDropdownButton` + `GrandchildPortal` components (useRef + useEffect positioning, data-grandchild-trigger attribute). (c) Hover stability → 3 layer defense: `closeDelay={300}` + `onValueChange` cancel (cancel auto-close saat grandchild aktif), `<li>` onMouseEnter cancel closeTimer, remove setTimeout(updatePosition, 100). Build OK; 72/72 tests pass.
8. **Galeri carousel** — Ubah galeri page dari grid → carousel pattern (c-carousel-9): `embla-carousel-react` + `embla-carousel-autoplay`, komponen `carousel.tsx` (shadcn pattern), `GalleryCarousel.tsx` (main + thumbnail navigation, auto-play 5000ms pause on hover, caption+credit overlay gradient bottom-left). Build OK; 72/72 tests pass.
9. **Timeline tracking** — Ganti progress line dots → Timeline component modern: `resources/js/components/reui/timeline.tsx` (base: Timeline, TimelineItem, TimelineHeader, TimelineSeparator, TimelineIndicator, TimelineDate, TimelineTitle, TimelineContent; states: done=green✓, current=teal●, todo=gray○), `resources/js/components/StatusTimeline.tsx` (shared: `getState()`, custom colors, `FollowUpFile`, notes, contentLink, files at current step). Pengaduan 4 steps (Diterima→Terverifikasi→Sedang Diproses→Selesai), Permohonan Info 3 steps (Diterima→Sedang Diproses→Selesai). Build OK; 72/72 tests pass.

Pending / catatan:
- Orfan file `storage/app/public/complaints/evidence/XUD947m0byQpYcjHqPMB7S7JzzriQT0Nx9MLafyM.jpg` — perlu `sudo rm` (di luar izin CLI).
- Bug pre-existing: navbar search box meluber horizontal di viewport ~765px (semua halaman) — di luar lingkup.
- Skrip verifikasi CDP disimpan di `/tmp/opencode/`; copy ke root repo sementara, hapus setelah dipakai. Catatan CDP script: `id` command integer, key Map pakai angka.
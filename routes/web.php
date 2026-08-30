<?php

use App\Modules\Admin\Http\Controllers\AgendaAdminController;
use App\Modules\Admin\Http\Controllers\MenuAdminController;
use App\Modules\Admin\Http\Controllers\AuditLogController;
use App\Modules\Admin\Http\Controllers\CategoryController;
use App\Modules\Admin\Http\Controllers\ComplaintAdminController;
use App\Modules\Admin\Http\Controllers\DashboardController;
use App\Modules\Admin\Http\Controllers\GalleryAdminController;
use App\Modules\Admin\Http\Controllers\StatisticsController;
use App\Modules\Admin\Http\Controllers\InfoRequestAdminController;
use App\Modules\Admin\Http\Controllers\MessageAdminController;
use App\Modules\Admin\Http\Controllers\OfficialAdminController;
use App\Modules\Admin\Http\Controllers\PostAdminController;
use App\Modules\Admin\Http\Controllers\PpidDocumentAdminController;
use App\Modules\Admin\Http\Controllers\ProfileAdminController;
use App\Modules\Admin\Http\Controllers\SliderAdminController;
use App\Modules\Admin\Http\Controllers\VillageAdminController;
use App\Modules\Admin\Http\Controllers\ServiceAdminController;
use App\Modules\Admin\Http\Controllers\UserAdminController;
use App\Modules\Cms\Http\Controllers\CmsPublicController;
use App\Modules\Complaint\Http\Controllers\ComplaintController;
use App\Modules\Content\Http\Controllers\PageController;
use App\Modules\InfoRequest\Http\Controllers\InfoRequestController;
use Illuminate\Support\Facades\Route;

// ===== Website publik =====
Route::get('/', [PageController::class, 'index'])->name('home');
Route::get('/profil', [CmsPublicController::class, 'profil'])->name('profil');
Route::get('/profil/{section}', [CmsPublicController::class, 'profil'])->where('section', 'visi-misi|struktur-organisasi|kelurahan')->name('profil.section');
Route::get('/layanan', [CmsPublicController::class, 'layanan'])->name('layanan');
Route::get('/layanan/{service:slug}', [CmsPublicController::class, 'layananShow'])->name('layanan.show');
Route::get('/informasi', [CmsPublicController::class, 'informasi'])->name('informasi');
Route::get('/informasi/berita', [CmsPublicController::class, 'berita'])->name('informasi.berita');
Route::get('/informasi/berita/{post:slug}', [CmsPublicController::class, 'beritaShow'])->name('informasi.berita.show');
Route::get('/informasi/agenda', [CmsPublicController::class, 'agenda'])->name('informasi.agenda');
Route::get('/informasi/galeri', [CmsPublicController::class, 'galeri'])->name('informasi.galeri');
Route::get('/informasi/dokumen', [CmsPublicController::class, 'dokumen'])->name('informasi.dokumen');
Route::get('/ppid/dokumen', [CmsPublicController::class, 'dokumen'])->name('ppid.dokumen');
Route::get('/kontak', [CmsPublicController::class, 'kontak'])->name('kontak');
    Route::post('/kontak', [CmsPublicController::class, 'kontakStore'])->middleware('throttle:message')->name('kontak.kirim');
Route::get('/formulir', [CmsPublicController::class, 'formulir'])->name('formulir');
Route::get('/ppid', [CmsPublicController::class, 'ppid'])->name('ppid');
Route::get('/privasi', [CmsPublicController::class, 'privasi'])->name('privasi');
Route::get('/sp4n', [CmsPublicController::class, 'sp4n'])->name('sp4n');

// Pengaduan (tanpa login — PRD 4.1)
Route::prefix('pengaduan')->name('pengaduan.')->group(function () {
    Route::get('/buat', [ComplaintController::class, 'create'])->name('buat');
    Route::post('/buat', [ComplaintController::class, 'store'])->middleware('throttle:complaint')->name('kirim');
    Route::get('/selesai/{ticket}', [ComplaintController::class, 'success'])->name('selesai');
    Route::get('/cek', [ComplaintController::class, 'checkForm'])->name('cek');
    Route::post('/cek', [ComplaintController::class, 'check'])->middleware('throttle:tracking')->name('cek.proses');
});

Route::prefix('permohonan-info')->name('permohonan-info.')->group(function () {
    Route::get('/', [InfoRequestController::class, 'create'])->name('buat');
    Route::post('/', [InfoRequestController::class, 'store'])->middleware('throttle:info-request')->name('kirim');
    Route::get('/selesai/{ticket}', [InfoRequestController::class, 'success'])->name('selesai');
    Route::get('/cek', [InfoRequestController::class, 'checkForm'])->name('cek');
    Route::post('/cek', [InfoRequestController::class, 'check'])->middleware('throttle:tracking')->name('cek.proses');
});

// ===== Admin (wajib login — PRD 4.2) =====
Route::prefix('admin')->middleware(['auth'])->group(function () {
    Route::get('/', fn () => redirect()->route('admin.dashboard'));
    Route::get('/dashboard', [DashboardController::class, 'index'])->name('admin.dashboard');

    // super_admin & admin only
    Route::middleware('not-user')->group(function () {
        Route::get('/statistik', [StatisticsController::class, 'index'])->name('admin.statistics');
        Route::get('/pengaduan', [ComplaintAdminController::class, 'index'])->name('admin.complaints');
        Route::get('/pengaduan/{complaint}', [ComplaintAdminController::class, 'show'])->name('admin.complaints.show');
        Route::post('/pengaduan/{complaint}/status', [ComplaintAdminController::class, 'updateStatus'])->name('admin.complaints.status');
        Route::post('/pengaduan/{complaint}/follow-up', [ComplaintAdminController::class, 'followUp'])->name('admin.complaints.follow-up');
        Route::resource('kategori', CategoryController::class)->except(['show'])->parameters(['kategori' => 'category'])->names('admin.categories');
        Route::get('/pesan', [MessageAdminController::class, 'index'])->name('admin.messages');
        Route::post('/pesan/{message}/baca', [MessageAdminController::class, 'markRead'])->name('admin.messages.read');
        Route::delete('/pesan/{message}', [MessageAdminController::class, 'destroy'])->name('admin.messages.destroy');
        Route::get('/permohonan-info', [InfoRequestAdminController::class, 'index'])->name('admin.info-requests');
        Route::get('/permohonan-info/{infoRequest}', [InfoRequestAdminController::class, 'show'])->name('admin.info-requests.show');
        Route::post('/permohonan-info/{infoRequest}/status', [InfoRequestAdminController::class, 'updateStatus'])->name('admin.info-requests.status');
    });

    Route::resource('berita', PostAdminController::class)->except(['show'])->parameters(['berita' => 'post'])->names('admin.posts');
    Route::resource('agenda', AgendaAdminController::class)->except(['show'])->names('admin.agendas');
    Route::resource('galeri', GalleryAdminController::class)->except(['show'])->parameters(['galeri' => 'gallery'])->names('admin.galleries');
    Route::resource('layanan', ServiceAdminController::class)->except(['show'])->parameters(['layanan' => 'service'])->names('admin.services');
    Route::resource('pejabat', OfficialAdminController::class)->except(['show'])->parameters(['pejabat' => 'official'])->names('admin.officials');
    Route::resource('slider', SliderAdminController::class)->except(['show'])->names('admin.sliders');
    Route::resource('kelurahan', VillageAdminController::class)->except(['show'])->parameters(['kelurahan' => 'village'])->names('admin.villages');
    Route::resource('dokumen-ppid', PpidDocumentAdminController::class)->except(['show'])->parameters(['dokumen-ppid' => 'document'])->names('admin.ppid-documents');

    // POST-only update routes (bypass mod_security blocking PUT)
    Route::post('/kategori/{category}/update', [CategoryController::class, 'update']);
    Route::post('/berita/{post}/update', [PostAdminController::class, 'update']);
    Route::post('/agenda/{agenda}/update', [AgendaAdminController::class, 'update']);
    Route::post('/galeri/{gallery}/update', [GalleryAdminController::class, 'update']);
    Route::post('/layanan/{service}/update', [ServiceAdminController::class, 'update']);
    Route::post('/pejabat/{official}/update', [OfficialAdminController::class, 'update']);
    Route::post('/slider/{slider}/update', [SliderAdminController::class, 'update']);
    Route::post('/kelurahan/{village}/update', [VillageAdminController::class, 'update']);
    Route::post('/dokumen-ppid/{document}/update', [PpidDocumentAdminController::class, 'update']);

    Route::get('/profil-pengaturan', [ProfileAdminController::class, 'index'])->name('admin.profile');
    Route::put('/profil-pengaturan', [ProfileAdminController::class, 'update'])->middleware('super-admin')->name('admin.profile.update');
    Route::post('/profil-pengaturan', [ProfileAdminController::class, 'update'])->middleware('super-admin')->name('admin.profile.update-post');
    Route::get('/audit-log', [AuditLogController::class, 'index'])->name('admin.audit-logs');

    // Users — daftar terbuka semua role; kelola hanya super_admin
    Route::get('/users', [UserAdminController::class, 'index'])->name('admin.users.index');
    Route::middleware('super-admin')->group(function () {
        Route::post('/users', [UserAdminController::class, 'store'])->name('admin.users.store');
        Route::put('/users/{user}', [UserAdminController::class, 'update'])->name('admin.users.update');
        Route::post('/users/{user}/update', [UserAdminController::class, 'update']);
        Route::delete('/users/{user}', [UserAdminController::class, 'destroy'])->name('admin.users.destroy');
    });

    // Menu management — super_admin only
    Route::middleware('super-admin')->group(function () {
        Route::get('/menus', [MenuAdminController::class, 'index'])->name('admin.menus.index');
        Route::post('/menus', [MenuAdminController::class, 'store'])->name('admin.menus.store');
        Route::post('/menus/{id}/update', [MenuAdminController::class, 'update'])->name('admin.menus.update');
        Route::post('/menus/{id}/toggle', [MenuAdminController::class, 'toggle'])->name('admin.menus.toggle');
        Route::post('/menus/{id}/destroy', [MenuAdminController::class, 'destroy'])->name('admin.menus.destroy');
        Route::post('/menus/reorder', [MenuAdminController::class, 'reorder'])->name('admin.menus.reorder');
    });
});

require __DIR__.'/auth.php';
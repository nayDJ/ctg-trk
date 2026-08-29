<?php

use App\Models\User;
use App\Modules\Complaint\Models\Category;
use App\Modules\Complaint\Models\Complaint;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(Illuminate\Foundation\Testing\RefreshDatabase::class);

beforeEach(function () {
    $this->seed(); // 7 kategori default PRD + 1 admin
});

it('menerima pengaduan tanpa login dan menghasilkan tiket + kode tracking', function () {
    $category = Category::first();

    $response = $this->post('/pengaduan/buat', [
        'name' => 'Budi Santoso',
        'phone' => '081234567890',
        'email' => 'budi@example.com',
        'address' => 'Jl. Contoh No. 1',
        'is_anonymous' => false,
        'category_id' => $category->id,
        'title' => 'Jalan berlubang di depan sekolah',
        'description' => 'Jalan di depan SDN 001 berlubang cukup dalam sejak dua minggu terakhir dan membahayakan pengendara.',
        'location' => 'Jl. Pendidikan, Kelurahan Kampung Enam',
    ]);

    $response->assertRedirect();

    $complaint = Complaint::first();
    expect($complaint)->not->toBeNull()
        ->and($complaint->ticket)->toMatch('/^TT-\d{8}-[A-Z0-9]{6}$/')
        ->and($complaint->tracking_code)->toMatch('/^[A-Z0-9]{6}$/')
        ->and($complaint->status->value)->toBe('SUBMITTED');

    // Riwayat awal tercatat
    expect($complaint->histories()->count())->toBe(1);
});

it('menolak pengaduan tanpa field wajib', function () {
    $this->post('/pengaduan/buat', ['name' => 'Budi'])
        ->assertSessionHasErrors(['category_id', 'title', 'description']);
});

it('menolak file bukti dengan ekstensi terlarang', function () {
    Storage::fake('public');
    $category = Category::first();

    $this->post('/pengaduan/buat', [
        'name' => 'Budi Santoso',
        'category_id' => $category->id,
        'title' => 'Sampah menumpuk',
        'description' => 'Sampah menumpuk di TPS sejak satu minggu dan menimbulkan bau tidak sedap di pemukiman warga.',
        'evidence' => [UploadedFile::fake()->create('virus.exe', 10)],
    ])->assertSessionHasErrors('evidence.0');
});

it('menyimpan bukti foto dengan path valid di disk publik', function () {
    Storage::fake('public');
    $category = Category::first();

    $response = $this->post('/pengaduan/buat', [
        'name' => 'Budi Santoso',
        'category_id' => $category->id,
        'title' => 'Tiang listrik miring',
        'description' => 'Tiang listrik di pinggir jalan miring ke arah rumah warga dan rawan roboh saat angin kencang.',
        'evidence' => [UploadedFile::fake()->image('bukti.jpg')->size(200)],
    ]);

    $response->assertRedirect();

    $file = Complaint::first()->files()->first();
    expect($file)->not->toBeNull()
        ->and($file->type)->toBe('evidence')
        ->and($file->path)->toStartWith('complaints/evidence/')
        ->and(Storage::disk('public')->exists($file->path))->toBeTrue()
        ->and($file->url())->toStartWith(asset('storage/'))
        ->and($file->mime)->toStartWith('image/');
});

it('mengirim pesan error saat penyimpanan bukti gagal', function () {
    $category = Category::first();

    $disk = \Mockery::mock(\Illuminate\Filesystem\FilesystemAdapter::class);
    $disk->shouldReceive('putFileAs')->andReturn(false);
    $this->app['filesystem']->set('public', $disk);

    $response = $this->post('/pengaduan/buat', [
        'name' => 'Budi Santoso',
        'category_id' => $category->id,
        'title' => 'Lampu taman mati',
        'description' => 'Lampu penerangan di taman kota mati total sehingga area menjadi gelap pada malam hari.',
        'evidence' => [UploadedFile::fake()->image('bukti.jpg')->size(100)],
    ]);

    $response->assertSessionHasErrors('evidence.0');
    expect(Complaint::count())->toBe(0);
});

it('menyimpan data pelapor meskipun anonim', function () {
    $category = Category::first();

    $this->post('/pengaduan/buat', [
        'name' => 'Ani Lestari',
        'phone' => '081299887766',
        'is_anonymous' => true,
        'category_id' => $category->id,
        'title' => 'Lampu jalan mati',
        'description' => 'Lampu penerangan jalan di RT 2 mati total sehingga jalan gelap pada malam hari dan rawan kecelakaan.',
    ]);

    $complaint = Complaint::first();
    expect($complaint->is_anonymous)->toBeTrue()
        ->and($complaint->name)->toBe('Ani Lestari')
        ->and($complaint->displayName())->toBe('Anonim');
});

it('menampilkan status pengaduan saat tiket dan kode tracking cocok', function () {
    $category = Category::first();
    $this->post('/pengaduan/buat', [
        'name' => 'Budi Santoso',
        'category_id' => $category->id,
        'title' => 'Drainase tersumbat',
        'description' => 'Drainase di depan pasar tersumbat sampah sehingga air menggenang saat hujan dan menimbulkan banjir.',
    ]);

    $complaint = Complaint::first();

    $this->post('/pengaduan/cek', [
        'ticket' => $complaint->ticket,
        'tracking_code' => strtolower($complaint->tracking_code),
    ])->assertSessionHas('tracked');
});

it('menampilkan thumbnail bukti tindak lanjut saat tracking pengaduan', function () {
    Storage::fake('public');
    $category = Category::first();
    $this->post('/pengaduan/buat', [
        'name' => 'Budi Santoso',
        'category_id' => $category->id,
        'title' => 'Drainase tersumbat',
        'description' => 'Drainase di depan pasar tersumbat sampah sehingga air menggenang saat hujan.',
    ]);

    $complaint = Complaint::first();

    $this->actingAs(User::first())
        ->post("/admin/pengaduan/{$complaint->id}/follow-up", [
            'note' => 'Diteruskan ke bidang kebersihan.',
            'files' => [UploadedFile::fake()->image('bukti.jpg', 100, 100)],
        ])
        ->assertRedirect();

    $this->post('/pengaduan/cek', [
        'ticket' => $complaint->ticket,
        'tracking_code' => strtolower($complaint->tracking_code),
    ])->assertSessionHas('tracked');

    $tracked = session('tracked');
    expect($tracked['follow_ups'])->toHaveCount(1)
        ->and($tracked['follow_ups'][0]['is_image'])->toBeTrue()
        ->and($tracked['follow_ups'][0]['name'])->toEndWith('.jpg');
});

it('menolak pengecekan dengan kode tracking salah', function () {
    $category = Category::first();
    $this->post('/pengaduan/buat', [
        'name' => 'Budi Santoso',
        'category_id' => $category->id,
        'title' => 'Drainase tersumbat',
        'description' => 'Drainase di depan pasar tersumbat sampah sehingga air menggenang saat hujan dan menimbulkan banjir.',
    ]);

    $complaint = Complaint::first();

    $this->post('/pengaduan/cek', [
        'ticket' => $complaint->ticket,
        'tracking_code' => 'XXXXXX',
    ])->assertSessionHasErrors('ticket');
});

it('melakukan rate limit pada submit pengaduan', function () {
    $category = Category::first();

    for ($i = 0; $i < 3; $i++) {
        $this->post('/pengaduan/buat', [
            'name' => 'Budi Santoso',
            'category_id' => $category->id,
            'title' => "Pengaduan ke-$i",
            'description' => 'Deskripsi pengaduan yang cukup panjang agar lolos validasi minimal dua puluh karakter.',
        ]);
    }

    $this->post('/pengaduan/buat', [
        'name' => 'Budi Santoso',
        'category_id' => $category->id,
        'title' => 'Pengaduan keempat',
        'description' => 'Deskripsi pengaduan yang cukup panjang agar lolos validasi minimal dua puluh karakter.',
    ])->assertStatus(429);
});

it('menghasilkan nomor tiket unik pada setiap pengaduan', function () {
    $category = Category::first();

    // Langsung via model (bukan HTTP) agar tidak kena rate limit submit
    for ($i = 0; $i < 10; $i++) {
        Complaint::create([
            'name' => 'Budi Santoso',
            'category_id' => $category->id,
            'title' => "Pengaduan ke-$i",
            'description' => 'Deskripsi pengaduan yang cukup panjang agar lolos validasi minimal dua puluh karakter.',
            'submitted_at' => now(),
        ]);
    }

    expect(Complaint::count())->toBe(10)
        ->and(Complaint::pluck('ticket')->unique()->count())->toBe(10)
        ->and(Complaint::pluck('tracking_code')->unique()->count())->toBe(10);
});
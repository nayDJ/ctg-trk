<?php

use App\Models\User;
use App\Modules\InfoRequest\Models\InfoRequest;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(Illuminate\Foundation\Testing\RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

it('publik dapat mengajukan permohonan informasi', function () {
    $response = $this->post('/permohonan-info', [
        'name' => 'Pemohon',
        'email' => 'pemohon@example.test',
        'phone' => '081234567890',
        'request_type' => 'Data penduduk',
        'details' => 'Saya membutuhkan data jumlah penduduk per kelurahan tahun terakhir.',
    ]);

    $response->assertRedirect();
    $request = InfoRequest::first();
    expect($request)->not->toBeNull()
        ->and($request->name)->toBe('Pemohon')
        ->and($request->ticket)->toStartWith('PI-')
        ->and($request->tracking_code)->toHaveLength(6)
        ->and($request->status->value)->toBe('SUBMITTED')
        ->and($request->histories()->count())->toBe(1);

    $response->assertRedirect(route('permohonan-info.selesai', $request->ticket));
});

it('permohonan informasi divalidasi', function () {
    $this->post('/permohonan-info', ['name' => '', 'email' => 'bukan-email', 'details' => 'x'])
        ->assertSessionHasErrors(['name', 'email', 'details']);
});

it('tracking permohonan dengan tiket dan kode yang cocok', function () {
    $request = InfoRequest::create([
        'name' => 'Pemohon', 'email' => 'a@b.test', 'details' => 'Informasi rinci yang diminta.',
        'status' => 'SUBMITTED', 'submitted_at' => now(),
    ]);

    $this->followingRedirects()
        ->post('/permohonan-info/cek', ['ticket' => $request->ticket, 'tracking_code' => $request->tracking_code])
        ->assertOk();

    $this->post('/permohonan-info/cek', ['ticket' => $request->ticket, 'tracking_code' => 'SALAH'])
        ->assertSessionHasErrors('ticket');
});

it('admin dapat mengubah status permohonan', function () {
    $admin = User::first();
    $request = InfoRequest::create([
        'name' => 'Pemohon', 'email' => 'a@b.test', 'details' => 'Informasi rinci yang diminta.',
        'status' => 'SUBMITTED', 'submitted_at' => now(),
    ]);
    $request->histories()->create(['status' => 'SUBMITTED', 'changed_at' => now()]);

    $this->actingAs($admin)
        ->post("/admin/permohonan-info/{$request->id}/status", ['status' => 'PROCESSING', 'content_link' => 'https://tarakantengah.go.id/dokumen/laporan-2025'])
        ->assertRedirect();

    expect($request->fresh()->status->value)->toBe('PROCESSING')
        ->and($request->fresh()->histories()->count())->toBe(2)
        ->and($request->fresh()->histories()->latest('id')->first()->content_link)->toBe('https://tarakantengah.go.id/dokumen/laporan-2025');

    $this->post('/permohonan-info/cek', ['ticket' => $request->ticket, 'tracking_code' => $request->tracking_code])
        ->assertSessionHas('tracked');
    $tracked = session('tracked');
    expect(collect($tracked['histories'])->firstWhere('status', 'Sedang Diproses')['content_link'])
        ->toBe('https://tarakantengah.go.id/dokumen/laporan-2025');

    $this->actingAs($admin)
        ->post("/admin/permohonan-info/{$request->id}/status", ['status' => 'COMPLETED', 'note' => 'Berkas dikirim via email.'])
        ->assertRedirect();

    expect($request->fresh()->status->value)->toBe('COMPLETED');
});

it('penolakan permohonan wajib mengisi catatan', function () {
    $admin = User::first();
    $request = InfoRequest::create([
        'name' => 'Pemohon', 'email' => 'a@b.test', 'details' => 'Informasi rinci yang diminta.',
        'status' => 'SUBMITTED', 'submitted_at' => now(),
    ]);

    $this->actingAs($admin)
        ->post("/admin/permohonan-info/{$request->id}/status", ['status' => 'REJECTED'])
        ->assertSessionHasErrors('note');

    expect($request->fresh()->status->value)->toBe('SUBMITTED');
});

it('admin dapat mengunggah berkas tindak lanjut permohonan', function () {
    Storage::fake('public');
    $admin = User::first();
    $request = InfoRequest::create([
        'name' => 'Pemohon', 'email' => 'a@b.test', 'details' => 'Informasi rinci yang diminta.',
        'status' => 'SUBMITTED', 'submitted_at' => now(),
    ]);
    $request->histories()->create(['status' => 'SUBMITTED', 'changed_at' => now()]);

    $this->actingAs($admin)
        ->post("/admin/permohonan-info/{$request->id}/status", [
            'status' => 'PROCESSING',
            'content_link' => 'https://tarakantengah.go.id/dokumen/laporan-2025',
            'files' => [
                UploadedFile::fake()->image('foto-kegiatan.jpg'),
                UploadedFile::fake()->create('laporan.docx', 50),
            ],
        ])
        ->assertRedirect();

    $files = $request->fresh()->followUpFiles;
    expect($files->count())->toBe(2)
        ->and($files->every(fn ($f) => $f->type === 'follow_up'))->toBeTrue()
        ->and(str_starts_with($files->first()->mime, 'image/'))->toBeTrue()
        ->and($files->last()->mime)->toBe('application/vnd.openxmlformats-officedocument.wordprocessingml.document');

    $this->post('/permohonan-info/cek', ['ticket' => $request->ticket, 'tracking_code' => $request->tracking_code])
        ->assertSessionHas('tracked');
    $tracked = session('tracked');
    expect($tracked['follow_ups'])->toHaveCount(2)
        ->and($tracked['follow_ups'][0]['is_image'])->toBeTrue()
        ->and($tracked['follow_ups'][1]['is_image'])->toBeFalse()
        ->and($tracked['follow_ups'][0]['url'])->toContain('/storage/');
});

it('role user tidak dapat mengakses permohonan info', function () {
    $user = User::where('role', 'user')->first();
    $this->actingAs($user)->get('/admin/permohonan-info')->assertForbidden();
});
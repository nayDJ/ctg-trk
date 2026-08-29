<?php

use App\Models\AuditLog;
use App\Models\User;
use App\Modules\Complaint\Models\Complaint;
use Illuminate\Support\Facades\Hash;

uses(Illuminate\Foundation\Testing\RefreshDatabase::class);

function createAdmin(): User
{
    return User::factory()->create(['password' => Hash::make('rahasia-lama-123')]);
}

it('menolak login dengan kredensial salah', function () {
    $this->post('/login', ['email' => 'salah@example.com', 'password' => 'salah'])
        ->assertSessionHasErrors('email');
});

it('mencatat audit log saat login dan logout', function () {
    $user = createAdmin();

    $this->post('/login', ['email' => $user->email, 'password' => 'rahasia-lama-123']);

    expect(AuditLog::where('action', 'login')->where('admin_id', $user->id)->exists())->toBeTrue();

    $this->post('/logout')->assertRedirect('/');
    expect(AuditLog::where('action', 'logout')->where('admin_id', $user->id)->exists())->toBeTrue();
});

it('membatasi akses admin tanpa login', function () {
    $this->get('/admin/dashboard')->assertRedirect('/login');
    $this->get('/admin/pengaduan')->assertRedirect('/login');
});

it('mengalirkan status SUBMITTED → VERIFIED → PROCESSING → COMPLETED', function () {
    $user = createAdmin();
    $complaint = Complaint::factory()->create();

    $this->actingAs($user)->post("/admin/pengaduan/{$complaint->id}/status", ['status' => 'VERIFIED'])
        ->assertRedirect();
    $this->actingAs($user)->post("/admin/pengaduan/{$complaint->id}/status", ['status' => 'PROCESSING'])
        ->assertRedirect();
    $this->actingAs($user)->post("/admin/pengaduan/{$complaint->id}/status", ['status' => 'COMPLETED'])
        ->assertRedirect();

    $complaint->refresh();
    expect($complaint->status->value)->toBe('COMPLETED')
        ->and($complaint->histories()->count())->toBe(3)
        ->and($complaint->histories()->latest('changed_at')->first()->admin_id)->toBe($user->id);
});

it('menolak status tidak valid', function () {
    $user = createAdmin();
    $complaint = Complaint::factory()->create();

    $this->actingAs($user)->post("/admin/pengaduan/{$complaint->id}/status", ['status' => 'MENGGANJAL'])
        ->assertSessionHasErrors('status');
});

it('mewajibkan catatan saat menolak pengaduan', function () {
    $user = createAdmin();
    $complaint = Complaint::factory()->create();

    $this->actingAs($user)->post("/admin/pengaduan/{$complaint->id}/status", ['status' => 'REJECTED'])
        ->assertSessionHasErrors('note');

    $this->actingAs($user)->post("/admin/pengaduan/{$complaint->id}/status", ['status' => 'REJECTED', 'note' => 'Data lokasi tidak ditemukan'])
        ->assertRedirect();

    expect($complaint->refresh()->status->value)->toBe('REJECTED');
});

it('mencatat audit log pada perubahan status', function () {
    $user = createAdmin();
    $complaint = Complaint::factory()->create();

    $this->actingAs($user)->post("/admin/pengaduan/{$complaint->id}/status", ['status' => 'VERIFIED']);

    expect(AuditLog::where('action', 'update status')->where('entity_id', $complaint->ticket)->exists())->toBeTrue();
});

it('melakukan rate limit pada login admin', function () {
    for ($i = 0; $i < 5; $i++) {
        $this->post('/login', ['email' => 'a@b.com', 'password' => 'salah']);
    }

    $this->post('/login', ['email' => 'a@b.com', 'password' => 'salah'])->assertStatus(429);
});

it('menambahkan kategori hanya oleh admin', function () {
    $this->post('/admin/kategori', ['name' => 'Baru'])
        ->assertRedirect('/login');

    $user = createAdmin();
    $this->actingAs($user)->post('/admin/kategori', ['name' => 'Kesehatan'])
        ->assertRedirect();

    expect(\App\Modules\Complaint\Models\Category::where('name', 'Kesehatan')->exists())->toBeTrue();
});

it('mencegah admin menghapus akun sendiri', function () {
    $user = createAdmin();

    $this->actingAs($user)->delete("/admin/users/{$user->id}");

    expect(User::find($user->id))->not->toBeNull();
});
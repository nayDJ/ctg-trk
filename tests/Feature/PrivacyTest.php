<?php

use App\Models\User;
use App\Modules\Complaint\Models\Category;
use App\Modules\Complaint\Models\Complaint;
use Illuminate\Support\Facades\Hash;

uses(Illuminate\Foundation\Testing\RefreshDatabase::class);

it('memasang masking pada listing publik', function () {
    $complaint = Complaint::factory()->create(['name' => 'Budi Santoso', 'phone' => '081234567890', 'email' => 'budi@example.com', 'is_anonymous' => false]);

    expect($complaint->displayName())->toBe('B*** S******')
        ->and(mask_phone($complaint->phone))->toBe('0812*****890')
        ->and(mask_email($complaint->email))->toBe('bu**@e***');
});

it('menyembunyikan seluruh identitas pada pengaduan anonim', function () {
    $complaint = Complaint::factory()->create(['is_anonymous' => true]);

    expect($complaint->displayName())->toBe('Anonim')
        ->and(mask_phone($complaint->phone))->not->toBe($complaint->phone)
        ->and(mask_email($complaint->email))->not->toBe($complaint->email);
});

it('tidak mengekspos data pelapor melalui beranda publik', function () {
    Complaint::factory()->create(['name' => 'Rahasia Pribadi', 'phone' => '081299887766']);

    $response = $this->get('/');
    $response->assertOk();

    expect($response->content())->not->toContain('Rahasia Pribadi')
        ->and($response->content())->not->toContain('081299887766');
});

it('menampilkan data lengkap hanya kepada admin', function () {
    $admin = User::factory()->create(['password' => Hash::make('rahasia-lama-123')]);
    $complaint = Complaint::factory()->create(['name' => 'Nama Rahasia Penuh', 'phone' => '081311122233']);

    $this->post('/login', ['email' => $admin->email, 'password' => 'rahasia-lama-123']);

    $response = $this->actingAs($admin)->get("/admin/pengaduan/{$complaint->id}");
    $response->assertOk();

    expect($response->content())->toContain('Nama Rahasia Penuh')
        ->and($response->content())->toContain('081311122233');
});

it('memastikan kategori aktif saja muncul di form publik', function () {
    Category::first()?->update(['is_active' => false]);

    $response = $this->get('/pengaduan/buat');
    $response->assertOk();

    expect($response->content())->not->toContain('Infrastruktur');
});
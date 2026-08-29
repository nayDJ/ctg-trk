<?php

use App\Models\User;
use App\Modules\Cms\Models\Post;
use App\Modules\Cms\Models\Setting;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(Illuminate\Foundation\Testing\RefreshDatabase::class);

function createRoleUser(string $role): User
{
    return User::factory()->create(['role' => $role]);
}

it('menolak akses role user ke modul pengaduan dan kategori', function () {
    $user = createRoleUser('user');
    $complaint = \App\Modules\Complaint\Models\Complaint::factory()->create();

    $this->actingAs($user)->get('/admin/pengaduan')->assertForbidden();
    $this->actingAs($user)->get('/admin/pengaduan/'.$complaint->id)->assertForbidden();
    $this->actingAs($user)->post("/admin/pengaduan/{$complaint->id}/status", ['status' => 'VERIFIED'])->assertForbidden();
    $this->actingAs($user)->get('/admin/kategori')->assertForbidden();
});

it('role user dapat membuat konten', function () {
    $user = createRoleUser('user');

    $this->actingAs($user)->post('/admin/berita', [
        'title' => 'Berita dari kontributor',
        'body' => 'Isi berita',
        'is_published' => true,
    ])->assertRedirect();

    expect(Post::where('title', 'Berita dari kontributor')->where('created_by', $user->id)->exists())->toBeTrue();
});

it('role user hanya dapat mengedit konten miliknya', function () {
    $user = createRoleUser('user');
    $own = Post::create(['title' => 'Punya user', 'body' => 'Isi', 'created_by' => $user->id]);
    $other = Post::create(['title' => 'Punya admin', 'body' => 'Isi']);

    $this->actingAs($user)->put("/admin/berita/{$own->id}", ['title' => 'Diubah sendiri', 'body' => 'Isi baru'])->assertRedirect();
    $this->actingAs($user)->put("/admin/berita/{$other->id}", ['title' => 'Diubah orang', 'body' => 'Isi baru'])->assertForbidden();

    expect($own->refresh()->title)->toBe('Diubah sendiri');
});

it('role user tidak dapat menghapus konten', function () {
    $user = createRoleUser('user');
    $post = Post::create(['title' => 'Akan dihapus', 'body' => 'Isi']);

    $this->actingAs($user)->delete("/admin/berita/{$post->id}")->assertForbidden();
});

it('admin biasa tidak dapat mengelola akun dan pengaturan', function () {
    $admin = createRoleUser('admin');

    $this->actingAs($admin)->post('/admin/users', [
        'name' => 'Akun Ilegal',
        'email' => 'ilegal@example.com',
        'password' => 'rahasia-123456',
        'role' => 'admin',
    ])->assertForbidden();

    $this->actingAs($admin)->put('/admin/profil-pengaturan', ['tentang' => 'Diubah admin biasa'])->assertForbidden();
});

it('super admin dapat mengelola akun dan pengaturan', function () {
    $super = createRoleUser('super_admin');

    $this->actingAs($super)->post('/admin/users', [
        'name' => 'Admin Baru',
        'email' => 'baru@example.com',
        'password' => 'rahasia-123456',
        'role' => 'admin',
    ])->assertRedirect();

    expect(User::where('email', 'baru@example.com')->exists())->toBeTrue();

    $this->actingAs($super)->put('/admin/profil-pengaturan', ['tentang' => 'Tentang diubah'])->assertRedirect();
});

it('gambar tentang dan struktur organisasi tersimpan dari panel pengaturan', function () {
    $super = createRoleUser('super_admin');

    $this->actingAs($super)->put('/admin/profil-pengaturan', [
        'tentang_img' => 'cms/tentang-baru.jpg',
        'struktur_organisasi_img' => 'cms/struktur-baru.jpg',
        'nama_camat' => 'Drs. Contoh',
    ])->assertRedirect();

    expect(Setting::get('tentang_img'))->toBe('cms/tentang-baru.jpg')
        ->and(Setting::get('struktur_organisasi_img'))->toBe('cms/struktur-baru.jpg')
        ->and(Setting::get('nama_camat'))->toBe('Drs. Contoh');

    $this->get('/')->assertOk()->assertSee('tentang-baru.jpg', false);
});

it('gambar tentang dapat diupload, diganti, dan dihapus dari panel', function () {
    Storage::fake('public');
    $super = createRoleUser('super_admin');

    $this->actingAs($super)->put('/admin/profil-pengaturan', [
        'tentang_img_file' => UploadedFile::fake()->image('tentang.jpg'),
    ])->assertRedirect();

    $path = Setting::get('tentang_img');
    expect($path)->toStartWith('cms/')
        ->and(Storage::disk('public')->exists($path))->toBeTrue();

    $this->actingAs($super)->put('/admin/profil-pengaturan', [
        'tentang_img_file' => UploadedFile::fake()->image('baru.jpg'),
    ])->assertRedirect();

    $new = Setting::get('tentang_img');
    expect($new)->not->toBe($path);
    Storage::disk('public')->assertMissing($path);
    Storage::disk('public')->assertExists($new);

    $this->actingAs($super)->put('/admin/profil-pengaturan', ['tentang_img' => ''])->assertRedirect();
    Storage::disk('public')->assertMissing($new);
    expect(Setting::get('tentang_img'))->toBe('');
});

it('semua role dapat melihat daftar users, audit log, dan profil', function () {
    foreach (['super_admin', 'admin', 'user'] as $role) {
        $user = createRoleUser($role);

        $this->actingAs($user)->get('/admin/users')->assertOk();
        $this->actingAs($user)->get('/admin/audit-log')->assertOk();
        $this->actingAs($user)->get('/admin/profil-pengaturan')->assertOk();
    }
});

it('role user tidak dapat menghapus akun meski via URL', function () {
    $user = createRoleUser('user');
    $target = createRoleUser('admin');

    $this->actingAs($user)->delete("/admin/users/{$target->id}")->assertForbidden();
});
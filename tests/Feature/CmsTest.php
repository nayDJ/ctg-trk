<?php

use App\Models\User;
use App\Modules\Cms\Models\Post;
use App\Modules\Cms\Models\Service;
use App\Modules\Cms\Models\Setting;

uses(Illuminate\Foundation\Testing\RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
});

it('menampilkan daftar berita publik beserta isinya', function () {
    $this->get('/informasi/berita')
        ->assertOk()
        ->assertSee('CONTOH', false);
});

it('menampilkan detail berita berdasarkan slug', function () {
    $post = Post::where('is_published', true)->first();

    $this->get("/informasi/berita/{$post->slug}")
        ->assertOk()
        ->assertSee('Kependudukan', false);
});

it('mencari berita berdasarkan judul', function () {
    $post = Post::where('is_published', true)->first();

    $this->get('/informasi/berita?q=' . urlencode('Pelayanan'))
        ->assertOk()
        ->assertSee('Pelayanan', false);
});

it('menampilkan agenda dan galeri publik', function () {
    $this->get('/informasi/agenda')->assertOk();
    $this->get('/informasi/galeri')->assertOk();
});

it('menampilkan daftar layanan dan detailnya', function () {
    $service = Service::first();

    $this->get('/layanan')
        ->assertOk()
        ->assertSee($service->name);

    $this->get("/layanan/{$service->slug}")
        ->assertOk()
        ->assertSee($service->name);
});

it('menampilkan profil dan kontak dari settings', function () {
    $this->get('/profil')->assertOk()->assertSee('Perangkat Daerah', false);
    $this->get('/kontak')->assertOk()->assertSee('jam_layanan', false);
});

it('setiap menu profil adalah halaman terpisah', function () {
    foreach (['/profil', '/profil/visi-misi', '/profil/struktur-organisasi', '/profil/kelurahan'] as $url) {
        $this->get($url)->assertOk();
    }
    foreach (['/profil/sejarah', '/profil/tupoksi', '/profil/maklumat', '/profil/abc'] as $url) {
        $this->get($url)->assertNotFound();
    }
});

it('menampilkan halaman kebijakan privasi', function () {
    $this->get('/privasi')->assertOk()->assertSee('Privacy', false);
});

it('hanya admin yang dapat membuat berita', function () {
    $this->post('/admin/berita', ['title' => 'Berita Rahasia', 'body' => 'Isi', 'is_published' => '1'])
        ->assertRedirect('/login');

    $admin = User::first();

    $this->actingAs($admin)
        ->post('/admin/berita', ['title' => 'Berita Baru', 'body' => 'Isi berita', 'is_published' => '1'])
        ->assertRedirect();

    $this->assertDatabaseHas('posts', ['title' => 'Berita Baru']);
});

it('menyimpan perubahan profil melalui panel admin', function () {
    $admin = User::first();

    $this->actingAs($admin)
        ->put('/admin/profil-pengaturan', ['alamat' => 'Jl. Contoh No. 1', 'email' => 'baru@example.test'])
        ->assertRedirect();

    $this->assertSame('Jl. Contoh No. 1', Setting::get('alamat'));
});

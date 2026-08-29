<?php

use App\Models\User;
use App\Modules\Cms\Models\Official;
use App\Modules\Cms\Models\PpidDocument;
use App\Modules\Cms\Models\Slider;
use App\Modules\Cms\Models\Village;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

uses(Illuminate\Foundation\Testing\RefreshDatabase::class);

beforeEach(function () {
    $this->seed();
    Storage::fake('public');
});

it('menampilkan halaman dokumen PPID publik', function () {
    $doc = PpidDocument::create([
        'title' => 'Dokumen Contoh',
        'category' => 'Informasi',
        'file_path' => 'ppid/documents/contoh.pdf',
        'is_published' => true,
    ]);

    $this->get('/informasi/dokumen')
        ->assertOk()
        ->assertSee('Dokumen Contoh', false);
});

it('admin dapat membuat pejabat, slider, kelurahan, dan dokumen', function () {
    $admin = User::first();

    $this->actingAs($admin)
        ->post('/admin/pejabat', ['name' => 'Nama Pejabat', 'position' => 'Camat', 'is_published' => '1'])
        ->assertRedirect();
    $this->assertDatabaseHas('officials', ['name' => 'Nama Pejabat']);

    $this->actingAs($admin)
        ->post('/admin/slider', [
            'title' => 'Selamat Datang',
            'image' => UploadedFile::fake()->image('slide.jpg'),
            'is_published' => '1',
        ])
        ->assertRedirect();
    $this->assertDatabaseHas('sliders', ['title' => 'Selamat Datang']);

    $this->actingAs($admin)
        ->post('/admin/kelurahan', ['name' => 'Kelurahan Contoh', 'is_published' => '1'])
        ->assertRedirect();
    $this->assertDatabaseHas('villages', ['name' => 'Kelurahan Contoh']);

    $this->actingAs($admin)
        ->post('/admin/dokumen-ppid', [
            'title' => 'Dokumen Baru',
            'file' => UploadedFile::fake()->create('doc.pdf', 100, 'application/pdf'),
            'is_published' => '1',
        ])
        ->assertRedirect();
    $this->assertDatabaseHas('ppid_documents', ['title' => 'Dokumen Baru']);
});

it('tamu dapat mengakses halaman formulir dan profil PPID', function () {
    $this->get('/formulir')->assertOk();
    $this->get('/ppid')->assertOk();
    $this->get('/kontak')->assertOk();
    $this->get('/sp4n')->assertOk();
});

it('tamu tidak dapat mengelola konten baru', function () {
    $this->post('/admin/pejabat', ['name' => 'X', 'position' => 'Y'])->assertRedirect('/login');
    $this->post('/admin/slider', [])->assertRedirect('/login');
    $this->post('/admin/kelurahan', ['name' => 'X'])->assertRedirect('/login');
    $this->post('/admin/dokumen-ppid', [])->assertRedirect('/login');
});

it('role user tidak dapat menghapus konten tetapi dapat mengedit miliknya', function () {
    $admin = User::first();
    $official = Official::create(['name' => 'Camat', 'position' => 'Camat', 'created_by' => $admin->id]);

    $user = User::where('role', 'user')->first();
    $this->actingAs($user)->delete("/admin/pejabat/{$official->id}")->assertForbidden();

    $this->actingAs($user)
        ->put("/admin/pejabat/{$official->id}", ['name' => 'Camat Baru', 'position' => 'Camat'])
        ->assertForbidden();
});

it('role user dapat mengedit pejabat yang ia buat sendiri', function () {
    $user = User::where('role', 'user')->first();
    $official = Official::create(['name' => 'Asli', 'position' => 'Lurah', 'created_by' => $user->id]);

    $this->actingAs($user)
        ->put("/admin/pejabat/{$official->id}", ['name' => 'Diubah', 'position' => 'Lurah'])
        ->assertRedirect();

    $this->assertDatabaseHas('officials', ['id' => $official->id, 'name' => 'Diubah']);
});

it('beranda menampilkan jumlah kelurahan dari modul', function () {
    Village::create(['name' => 'Kelurahan A', 'is_published' => true]);
    Village::create(['name' => 'Kelurahan B', 'is_published' => true]);
    Village::create(['name' => 'Kelurahan C', 'is_published' => false]);

    $this->get('/')->assertOk()->assertSee('Kelurahan', false);
    expect(Village::where('is_published', true)->count())->toBe(2);
});
it('publik dapat mengirim pesan melalui halaman kontak', function () {
    $this->post('/kontak', [
        'name' => 'Warga',
        'email' => 'warga@example.test',
        'subject' => 'Saran',
        'message' => 'Isi pesan.',
    ])->assertRedirect()->assertSessionHas('success');

    $this->assertDatabaseHas('messages', ['name' => 'Warga', 'subject' => 'Saran', 'is_read' => false]);
});

it('pesan kontak divalidasi', function () {
    $this->post('/kontak', ['name' => '', 'email' => 'bukan-email', 'subject' => '', 'message' => ''])
        ->assertSessionHasErrors(['name', 'email', 'subject', 'message']);
});

it('admin dapat menandai dan menghapus pesan', function () {
    $admin = User::first();
    $message = App\Modules\Cms\Models\Message::create([
        'name' => 'Warga', 'email' => 'warga@example.test', 'subject' => 'Saran', 'message' => 'Isi.',
    ]);

    $this->actingAs($admin)->post("/admin/pesan/{$message->id}/baca")->assertRedirect();
    $this->assertDatabaseHas('messages', ['id' => $message->id, 'is_read' => true]);

    $this->actingAs($admin)->delete("/admin/pesan/{$message->id}")->assertRedirect();
    $this->assertDatabaseMissing('messages', ['id' => $message->id]);
});

it('role user tidak dapat mengakses pesan masuk', function () {
    $user = User::where('role', 'user')->first();
    $this->actingAs($user)->get('/admin/pesan')->assertForbidden();
});

it('kelurahan dengan leader_name otomatis membuat pejabat Lurah', function () {
    $village = Village::create(['name' => 'Kelurahan Test', 'leader_name' => 'H. Test', 'is_published' => true]);

    $this->assertDatabaseHas('officials', [
        'village_id' => $village->id,
        'name' => 'H. Test',
        'position' => 'Lurah',
        'is_published' => true,
    ]);
});

it('perubahan leader_name ikut mengubah nama pejabat Lurah', function () {
    $village = Village::create(['name' => 'Kelurahan Test', 'leader_name' => 'Nama Lama', 'is_published' => true]);
    $village->update(['leader_name' => 'Nama Baru']);

    $this->assertDatabaseHas('officials', ['village_id' => $village->id, 'name' => 'Nama Baru', 'position' => 'Lurah']);
});

it('leader_name dikosongkan menghapus pejabat Lurah otomatis', function () {
    $village = Village::create(['name' => 'Kelurahan Test', 'leader_name' => 'H. Test', 'is_published' => true]);
    $village->update(['leader_name' => null]);

    $this->assertDatabaseMissing('officials', ['village_id' => $village->id]);
});

it('kelurahan tidak terbit menghapus pejabat Lurah otomatis', function () {
    $village = Village::create(['name' => 'Kelurahan Test', 'leader_name' => 'H. Test', 'is_published' => true]);
    $village->update(['is_published' => false]);

    $this->assertDatabaseMissing('officials', ['village_id' => $village->id]);
});

it('penghapusan kelurahan ikut menghapus pejabat Lurah', function () {
    $village = Village::create(['name' => 'Kelurahan Test', 'leader_name' => 'H. Test', 'is_published' => true]);
    $village->delete();

    $this->assertDatabaseMissing('officials', ['village_id' => $village->id]);
});

it('penghapusan Lurah via admin mengosongkan leader_name kelurahan', function () {
    $admin = User::first();
    $village = Village::create(['name' => 'Kelurahan Test', 'leader_name' => 'H. Test', 'is_published' => true]);
    $official = Official::where('village_id', $village->id)->first();

    $this->actingAs($admin)->delete("/admin/pejabat/{$official->id}")->assertRedirect();

    $this->assertDatabaseHas('villages', ['id' => $village->id, 'leader_name' => null]);
    $this->assertDatabaseMissing('officials', ['village_id' => $village->id]);
});

it('jabatan Lurah otomatis persis "Lurah"', function () {
    $village = Village::create(['name' => 'Kelurahan Test', 'leader_name' => 'H. Test', 'is_published' => true]);

    expect(Official::where('village_id', $village->id)->value('position'))->toBe('Lurah');
});

it('role user tidak dapat menghapus Lurah otomatis', function () {
    $user = User::where('role', 'user')->first();
    $village = Village::create(['name' => 'Kelurahan Test', 'leader_name' => 'H. Test', 'is_published' => true]);
    $official = Official::where('village_id', $village->id)->first();

    $this->actingAs($user)->delete("/admin/pejabat/{$official->id}")->assertForbidden();
});

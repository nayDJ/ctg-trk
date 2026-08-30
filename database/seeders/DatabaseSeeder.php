<?php

namespace Database\Seeders;

use App\Models\AuditLog;
use App\Modules\Cms\Models\Agenda;
use App\Modules\Cms\Models\Gallery;
use App\Modules\Cms\Models\Post;
use App\Modules\Cms\Models\Service;
use App\Modules\Cms\Models\Setting;
use App\Modules\Complaint\Models\Category;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::updateOrCreate(
            ['email' => 'admin@kecamatan-tarakan-tengah.go.id'],
            ['name' => 'Admin Kecamatan', 'password' => 'Admin-TarakanTengah-2026', 'role' => 'super_admin']
        );

        User::updateOrCreate(
            ['email' => 'petugas@kecamatan-tarakan-tengah.go.id'],
            ['name' => 'Petugas Layanan', 'password' => 'Petugas-TarakanTengah-2026', 'role' => 'admin']
        );

        User::updateOrCreate(
            ['email' => 'kontributor@kecamatan-tarakan-tengah.go.id'],
            ['name' => 'Kontributor Konten', 'password' => 'Kontributor-TarakanTengah-2026', 'role' => 'user']
        );

        $categories = ['Infrastruktur', 'Kebersihan', 'Keamanan', 'Pelayanan Publik', 'Lingkungan', 'Fasilitas Umum', 'Lainnya'];

        foreach ($categories as $name) {
            Category::updateOrCreate(['name' => $name], ['slug' => Str::slug($name)]);
        }

        $this->call(MenuSeeder::class);

        $this->seedSettings();
        $this->seedServices();
        $this->seedPosts($admin);
        $this->seedAgendas($admin);
        $this->seedGalleries($admin);
    }

    private function seedSettings(): void
    {
        Setting::setMany([
            // Konten profil (sumber: portal resmi portal.tarakankota.go.id/ctg)
            'tentang' => "Kecamatan Tarakan Tengah merupakan Perangkat Daerah yang bersifat kewilayahan, dibentuk dalam rangka meningkatkan koordinasi penyelenggaraan pemerintahan, pelayanan publik, dan pemberdayaan masyarakat kelurahan.\n\nKecamatan dipimpin oleh Camat yang berkedudukan di bawah dan bertanggung jawab kepada Wali Kota melalui Sekretaris Daerah, serta melaksanakan sebagian urusan pemerintahan yang dilimpahkan Wali Kota.\n\nDengan wilayah yang dinamis, Kecamatan Tarakan Tengah berfungsi sebagai pusat koordinasi pelayanan publik, pembangunan, dan pembinaan kemasyarakatan yang terintegrasi bagi 5 kelurahan.",
            'sejarah' => "Kecamatan Tarakan Tengah dibentuk berdasarkan Peraturan Daerah Kota Tarakan Nomor 4 Tahun 2016 tentang Pembentukan dan Susunan Perangkat Daerah, yang kemudian diubah dengan Peraturan Daerah Kota Tarakan Nomor 9 Tahun 2020. Struktur, tugas, dan fungsi diatur melalui Peraturan Wali Kota Tarakan Nomor 88 Tahun 2020.",
            'visi' => '"Mewujudkan Kecamatan Tarakan Tengah yang Maju, Sejahtera, dan Inovatif melalui Pelayanan Publik yang Prima."',
            'misi' => "Meningkatkan kualitas pelayanan administrasi terpadu.\nMendorong partisipasi masyarakat dalam pembangunan.\nMenciptakan lingkungan yang aman, tertib, dan bersih.",
            'struktur_organisasi_img' => 'cms/struktur-organisasi.jpg',
            'kelurahan' => "Kampung I Skip\nPamusian\nSebengkok\nSelumit\nSelumit Pantai",
            'sambutan_camat' => 'Selamat datang di portal resmi Kecamatan Tarakan Tengah. Kami berkomitmen menyelenggarakan pelayanan publik yang cepat, transparan, dan akuntabel bagi seluruh masyarakat.',
            'tupoksi' => "1. Menyelenggarakan urusan pemerintahan umum.\n2. Mengoordinasikan kegiatan pemberdayaan masyarakat.\n3. Mengoordinasikan upaya penyelenggaraan ketenteraman dan ketertiban umum.\n4. Mengoordinasikan penerapan dan penegakan Peraturan Daerah dan Peraturan Wali Kota.\n5. Mengoordinasikan pemeliharaan prasarana dan sarana pelayanan umum.\n6. Mengoordinasikan penyelenggaraan kegiatan pemerintahan yang dilakukan oleh Perangkat Daerah di tingkat kecamatan.\n7. Membina dan mengawasi penyelenggaraan kegiatan kelurahan.\n8. Melaksanakan urusan pemerintahan yang menjadi kewenangan daerah yang tidak dilaksanakan oleh unit kerja pemerintahan daerah di kecamatan.\n9. Melaksanakan tugas lain yang diperintahkan oleh peraturan perundang-undangan.",
            'maklumat' => '"Dengan ini, kami menyatakan sanggup menyelenggarakan pelayanan sesuai standar pelayanan yang telah ditetapkan dan apabila tidak menepati janji ini, kami siap menerima sanksi sesuai peraturan perundang-undangan yang berlaku."',
            'nama_camat' => 'Andry Rawung, S.STP, M.H.',

            // Kontak — ponytail: verifikasi alamat/telepon resmi oleh admin
            'alamat' => 'Kantor Camat Tarakan Tengah, Kota Tarakan, Kalimantan Utara 77113',
            'telepon' => '(0551) 23119',
            'email' => 'kec.tarakan.tengah@tarakankota.go.id',
            'jam_layanan' => "Senin - Kamis: 08.00 - 16.00 WITA\nJumat: 08.00 - 11.30 & 13.30 - 16.00 WITA",
            'maps_embed_url' => 'https://maps.google.com/maps?q=Kecamatan%20Tarakan%20Tengah%2C%20Tarakan&output=embed',

            // Statistik penduduk
            'jumlah_warga' => '45.230',
            'jumlah_rt' => '120',
            'jumlah_kk' => '12.450',
        ]);
    }

    private function seedServices(): void
    {
        $services = [
            [
                'name' => 'Administrasi Kependudukan',
                'description' => 'Pelayanan pembuatan dan perbaikan dokumen kependudukan: KTP elektronik, Kartu Keluarga, akta kelahiran, dan surat keterangan kependudukan lainnya.',
                'requirements' => "Fotokopi KTP/KK yang masih berlaku.\nSurat pengantar dari kelurahan.\nMaterai sesuai ketentuan untuk dokumen tertentu.",
                'procedure' => "1. Ambil nomor antrean di loket pelayanan.\n2. Serahkan berkas persyaratan kepada petugas.\n3. Petugas memverifikasi berkas dan memproses.\n4. Dokumen selesai dan diserahkan kepada pemohon.",
                'estimated_time' => '1 - 3 hari kerja',
                'form_url' => null,
            ],
            [
                'name' => 'Perizinan Usaha Mikro',
                'description' => 'Pendaftaran Izin Usaha Mikro dan Kecil (IUMK) serta rekomendasi izin usaha untuk masyarakat lokal.',
                'requirements' => "Fotokopi KTP.\nFotokopi KK.\nFoto usaha (lokasi dan produk).",
                'procedure' => "1. Ajukan permohonan ke petugas layanan.\n2. Lengkapi berkas persyaratan.\n3. Petugas memverifikasi dan meneruskan ke dinas terkait.\n4. Izin terbit dan diserahkan kepada pemohon.",
                'estimated_time' => '5 hari kerja',
                'form_url' => null,
            ],
            [
                'name' => 'Layanan Pengaduan',
                'description' => 'Sampaikan aspirasi, keluhan, atau laporan fasilitas umum langsung ke admin melalui portal pengaduan online, tanpa perlu datang ke kantor.',
                'requirements' => 'Cukup mengisi formulir pengaduan pada portal (opsional anonim).',
                'procedure' => "1. Buka halaman Buat Pengaduan.\n2. Isi data pelapor dan detail pengaduan.\n3. Simpan nomor tiket untuk memantau status.\n4. Pantau tindak lanjut melalui Cek Status.",
                'estimated_time' => 'Maksimal 3 hari kerja untuk verifikasi awal',
                'form_url' => '/pengaduan/buat',
            ],
            [
                'name' => 'Surat Keterangan',
                'description' => 'Penerbitan surat keterangan umum seperti domisili, tidak mampu, dan keterangan lainnya bagi warga kecamatan.',
                'requirements' => "Fotokopi KTP/KK.\nSurat pengantar dari kelurahan.\nKeterangan tambahan sesuai jenis surat.",
                'procedure' => "1. Lengkapi berkas persyaratan.\n2. Ajukan ke loket pelayanan kecamatan.\n3. Petugas memverifikasi dan menerbitkan surat.",
                'estimated_time' => '1 hari kerja',
                'form_url' => null,
            ],
        ];

        foreach ($services as $service) {
            Service::updateOrCreate(
                ['slug' => Str::slug($service['name'])],
                [...$service, 'slug' => Str::slug($service['name']), 'is_active' => true]
            );
        }
    }

    private function seedPosts(User $admin): void
    {
        $posts = [
            [
                'title' => 'CONTOH — Pelayanan Administrasi Kependudukan Kini Lebih Cepat dengan Sistem Antrean Digital',
                'excerpt' => 'Draft berita contoh. Ganti dengan berita resmi kecamatan melalui menu Berita pada panel admin.',
                'body' => "Draft berita contoh untuk keperluan tampilan awal website. Berita ini dapat diubah atau dihapus melalui panel admin.\n\nKecamatan Tarakan Tengah terus berupaya meningkatkan kualitas pelayanan publik. Warga yang mengurus dokumen kependudukan kini dapat memanfaatkan sistem antrean digital di loket pelayanan kecamatan.\n\nGunakan halaman Pengaduan untuk menyampaikan aspirasi, atau hubungi kantor kecamatan pada jam pelayanan untuk informasi lebih lanjut.",
                'cover_image' => 'cms/kantor-kecamatan.jpg',
                'cover_credit' => 'Ezagren — Wikimedia Commons (CC BY-SA 4.0)',
                'is_published' => true,
            ],
            [
                'title' => 'CONTOH — Warga Tarakan Tengah Diminta Aktif Menjaga Kebersihan Lingkungan',
                'excerpt' => 'Draft berita contoh. Ganti dengan berita resmi kecamatan melalui menu Berita pada panel admin.',
                'body' => "Draft berita contoh untuk keperluan tampilan awal website. Berita ini dapat diubah atau dihapus melalui panel admin.\n\nKebersihan lingkungan merupakan tanggung jawab bersama. Masyarakat dihimbau untuk membuang sampah pada tempatnya dan menjaga kebersihan saluran air di lingkungan masing-masing.\n\nPengaduan terkait kebersihan dapat disampaikan melalui portal pengaduan online Kecamatan Tarakan Tengah.",
                'cover_image' => 'cms/pelabuhan-malundung.png',
                'cover_credit' => 'Raja Drone ID — Wikimedia Commons (CC BY 3.0)',
                'is_published' => true,
            ],
            [
                'title' => 'CONTOH — Portal Layanan Pengaduan Resmi Kecamatan Tarakan Tengah Telah Hadir',
                'excerpt' => 'Draft berita contoh. Ganti dengan berita resmi kecamatan melalui menu Berita pada panel admin.',
                'body' => "Draft berita contoh untuk keperluan tampilan awal website. Berita ini dapat diubah atau dihapus melalui panel admin.\n\nPortal layanan pengaduan resmi Kecamatan Tarakan Tengah kini dapat diakses oleh seluruh masyarakat. Warga dapat menyampaikan pengaduan secara daring, memantau status penanganan menggunakan nomor tiket, dan melihat statistik layanan secara transparan.\n\nLayanan ini merupakan wujud komitmen kecamatan dalam menyelenggarakan pemerintahan yang terbuka dan akuntabel.",
                'cover_image' => 'cms/skyline-tarakan.png',
                'cover_credit' => 'Sekretariat Kabinet RI — Wikimedia Commons (Public domain)',
                'is_published' => true,
            ],
        ];

        foreach ($posts as $post) {
            Post::updateOrCreate(
                ['slug' => Str::slug($post['title'])],
                [...$post, 'slug' => Str::slug($post['title']), 'created_by' => $admin->id, 'published_at' => now()]
            );
        }
    }

    private function seedAgendas(User $admin): void
    {
        $agendas = [
            [
                'title' => 'CONTOH — Rapat Koordinasi Lurah Se-Kecamatan Tarakan Tengah',
                'description' => 'Draft agenda contoh. Ganti dengan agenda resmi melalui panel admin.',
                'location' => 'Aula Kantor Kecamatan Tarakan Tengah',
                'starts_at' => now()->addDays(3)->setTime(9, 0),
                'ends_at' => now()->addDays(3)->setTime(11, 0),
            ],
            [
                'title' => 'CONTOH — Pelayanan Keliling Administrasi Kependudukan',
                'description' => 'Draft agenda contoh. Ganti dengan agenda resmi melalui panel admin.',
                'location' => 'Halaman Kantor Kelurahan Pamusian',
                'starts_at' => now()->addDays(7)->setTime(8, 30),
                'ends_at' => now()->addDays(7)->setTime(14, 0),
            ],
            [
                'title' => 'CONTOH — Jumat Bersih Lingkungan Kecamatan',
                'description' => 'Draft agenda contoh. Ganti dengan agenda resmi melalui panel admin.',
                'location' => 'Seluruh Kelurahan Tarakan Tengah',
                'starts_at' => now()->addDays(9)->setTime(7, 0),
                'ends_at' => now()->addDays(9)->setTime(10, 0),
            ],
        ];

        foreach ($agendas as $agenda) {
            Agenda::create([...$agenda, 'is_published' => true, 'created_by' => $admin->id]);
        }
    }

    private function seedGalleries(User $admin): void
    {
        $galleries = [
            ['caption' => 'Kantor Kecamatan Tarakan Tengah', 'image' => 'cms/kantor-kecamatan.jpg', 'credit' => 'Ezagren — Wikimedia Commons (CC BY-SA 4.0)'],
            ['caption' => 'Islamic Center Tarakan', 'image' => 'cms/islamic-center.jpg', 'credit' => 'Si Gam — Wikimedia Commons (CC BY-SA 4.0)'],
            ['caption' => 'Pelabuhan Malundung', 'image' => 'cms/pelabuhan-malundung.png', 'credit' => 'Raja Drone ID — Wikimedia Commons (CC BY 3.0)'],
            ['caption' => 'Cakrawala Kota Tarakan', 'image' => 'cms/skyline-tarakan.png', 'credit' => 'Sekretariat Kabinet RI — Wikimedia Commons (Public domain)'],
        ];

        foreach ($galleries as $gallery) {
            Gallery::create([...$gallery, 'is_published' => true, 'created_by' => $admin->id]);
        }
    }
}
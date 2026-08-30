<?php

namespace Database\Seeders;

use App\Models\Menu;
use Illuminate\Database\Seeder;

class MenuSeeder extends Seeder
{
    public function run(): void
    {
        $all = ['super_admin', 'admin', 'user'];
        $adminOnly = ['super_admin'];
        $adminAndSuper = ['super_admin', 'admin'];

        // --- Admin sidebar ---
        $admin = [
            ['label' => 'Dashboard', 'href' => '/admin/dashboard', 'icon' => 'LayoutDashboard', 'context' => 'admin', 'sort_order' => 0, 'visibility' => null],
            ['label' => 'Statistik', 'href' => '/admin/statistik', 'icon' => 'BarChart3', 'context' => 'admin', 'sort_order' => 1, 'visibility' => null],
            ['label' => 'Pengaduan', 'href' => '/admin/pengaduan', 'icon' => 'Inbox', 'context' => 'admin', 'sort_order' => 2, 'visibility' => null],
            ['label' => 'Kategori', 'href' => '/admin/kategori', 'icon' => 'Tag', 'context' => 'admin', 'sort_order' => 3, 'visibility' => null],
            ['label' => 'Pesan Masuk', 'href' => '/admin/pesan', 'icon' => 'Mail', 'context' => 'admin', 'sort_order' => 4, 'visibility' => null],
            ['label' => 'Permohonan Info', 'href' => '/admin/permohonan-info', 'icon' => 'FileSearch', 'context' => 'admin', 'sort_order' => 5, 'visibility' => null],
            ['label' => 'Berita', 'href' => '/admin/berita', 'icon' => 'Newspaper', 'context' => 'admin', 'sort_order' => 6, 'visibility' => null],
            ['label' => 'Pejabat', 'href' => '/admin/pejabat', 'icon' => 'Award', 'context' => 'admin', 'sort_order' => 7, 'visibility' => null],
            ['label' => 'Slider Banner', 'href' => '/admin/slider', 'icon' => 'SlidersHorizontal', 'context' => 'admin', 'sort_order' => 8, 'visibility' => null],
            ['label' => 'Kelurahan', 'href' => '/admin/kelurahan', 'icon' => 'MapPin', 'context' => 'admin', 'sort_order' => 9, 'visibility' => null],
            ['label' => 'Dokumen PPID', 'href' => '/admin/dokumen-ppid', 'icon' => 'FileText', 'context' => 'admin', 'sort_order' => 10, 'visibility' => null],
            ['label' => 'Agenda', 'href' => '/admin/agenda', 'icon' => 'CalendarDays', 'context' => 'admin', 'sort_order' => 11, 'visibility' => null],
            ['label' => 'Galeri', 'href' => '/admin/galeri', 'icon' => 'Images', 'context' => 'admin', 'sort_order' => 12, 'visibility' => null],
            ['label' => 'Layanan', 'href' => '/admin/layanan', 'icon' => 'HandHelping', 'context' => 'admin', 'sort_order' => 13, 'visibility' => null],
            ['label' => 'Profil & Pengaturan', 'href' => '/admin/profil-pengaturan', 'icon' => 'Settings2', 'context' => 'admin', 'sort_order' => 14, 'visibility' => null],
            ['label' => 'Manajemen Users', 'href' => '/admin/users', 'icon' => 'Users', 'context' => 'admin', 'sort_order' => 15, 'visibility' => $adminOnly],
            ['label' => 'Manajemen Menu', 'href' => '/admin/menus', 'icon' => 'Menu', 'context' => 'admin', 'sort_order' => 16, 'visibility' => $adminOnly],
            ['label' => 'Audit Log', 'href' => '/admin/audit-log', 'icon' => 'ScrollText', 'context' => 'admin', 'sort_order' => 17, 'visibility' => $adminOnly],
        ];

        foreach ($admin as $item) {
            Menu::create($item + ['is_active' => true]);
        }

        // --- Public navbar ---
        $beranda = Menu::create(['label' => 'Beranda', 'href' => '/', 'icon' => null, 'context' => 'public', 'sort_order' => 0, 'is_active' => true, 'visibility' => null]);

        $profil = Menu::create(['label' => 'Profil', 'href' => '/profil', 'icon' => null, 'context' => 'public', 'sort_order' => 1, 'is_active' => true, 'visibility' => null]);
        Menu::create(['parent_id' => $profil->id, 'label' => 'Tentang Kami', 'href' => '/profil', 'context' => 'public', 'sort_order' => 0, 'is_active' => true, 'visibility' => null]);
        Menu::create(['parent_id' => $profil->id, 'label' => 'Visi & Misi', 'href' => '/profil/visi-misi', 'context' => 'public', 'sort_order' => 1, 'is_active' => true, 'visibility' => null]);
        Menu::create(['parent_id' => $profil->id, 'label' => 'Struktur Organisasi', 'href' => '/profil/struktur-organisasi', 'context' => 'public', 'sort_order' => 2, 'is_active' => true, 'visibility' => null]);
        Menu::create(['parent_id' => $profil->id, 'label' => 'Kelurahan', 'href' => '/profil/kelurahan', 'context' => 'public', 'sort_order' => 3, 'is_active' => true, 'visibility' => null]);

        $layanan = Menu::create(['label' => 'Layanan', 'href' => '/layanan', 'icon' => null, 'context' => 'public', 'sort_order' => 2, 'is_active' => true, 'visibility' => null]);
        $infoLayanan = Menu::create(['parent_id' => $layanan->id, 'label' => 'Info Layanan', 'href' => '/layanan', 'context' => 'public', 'sort_order' => 0, 'is_active' => true, 'visibility' => null]);
        Menu::create(['parent_id' => $layanan->id, 'label' => 'Download Formulir', 'href' => '/formulir', 'context' => 'public', 'sort_order' => 1, 'is_active' => true, 'visibility' => null]);

        $informasi = Menu::create(['label' => 'Informasi', 'href' => '/informasi', 'icon' => null, 'context' => 'public', 'sort_order' => 3, 'is_active' => true, 'visibility' => null]);
        Menu::create(['parent_id' => $informasi->id, 'label' => 'Berita', 'href' => '/informasi/berita', 'context' => 'public', 'sort_order' => 0, 'is_active' => true, 'visibility' => null]);
        Menu::create(['parent_id' => $informasi->id, 'label' => 'Agenda', 'href' => '/informasi/agenda', 'context' => 'public', 'sort_order' => 1, 'is_active' => true, 'visibility' => null]);
        Menu::create(['parent_id' => $informasi->id, 'label' => 'Galeri', 'href' => '/informasi/galeri', 'context' => 'public', 'sort_order' => 2, 'is_active' => true, 'visibility' => null]);

        $ppid = Menu::create(['label' => 'PPID', 'href' => '/ppid', 'icon' => null, 'context' => 'public', 'sort_order' => 4, 'is_active' => true, 'visibility' => null]);
        Menu::create(['parent_id' => $ppid->id, 'label' => 'Profil PPID', 'href' => '/ppid', 'context' => 'public', 'sort_order' => 0, 'is_active' => true, 'visibility' => null]);
        Menu::create(['parent_id' => $ppid->id, 'label' => 'Dokumen Publik', 'href' => '/ppid/dokumen', 'context' => 'public', 'sort_order' => 1, 'is_active' => true, 'visibility' => null]);
        Menu::create(['parent_id' => $ppid->id, 'label' => 'Permohonan Info', 'href' => '/permohonan-info', 'context' => 'public', 'sort_order' => 2, 'is_active' => true, 'visibility' => null]);

        Menu::create(['label' => 'SP4N-LAPOR', 'href' => '/sp4n', 'icon' => null, 'context' => 'public', 'sort_order' => 5, 'is_active' => true, 'visibility' => null]);
        Menu::create(['label' => 'Kontak Kami', 'href' => '/kontak', 'icon' => null, 'context' => 'public', 'sort_order' => 6, 'is_active' => true, 'visibility' => null]);
    }
}

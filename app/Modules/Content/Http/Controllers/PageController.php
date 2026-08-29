<?php

namespace App\Modules\Content\Http\Controllers;

use App\Models\PageView;
use App\Modules\Complaint\Enums\ComplaintStatus;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Cms\Models\Official;
use App\Modules\Cms\Models\Service;
use App\Modules\Cms\Models\Setting;
use App\Modules\Cms\Models\Slider;
use App\Modules\Cms\Models\Village;
use Inertia\Inertia;
use Inertia\Response;

class PageController
{
    public function index(): Response
    {
        $settings = Setting::allValues();

        $population_stats = [
            'jumlah_warga' => $settings->get('jumlah_warga', '0'),
            'jumlah_rt' => $settings->get('jumlah_rt', '0'),
            'jumlah_kk' => $settings->get('jumlah_kk', '0'),
        ];

        $visitorStats = [
            'online' => PageView::where('created_at', '>', now()->subMinutes(3))->distinct('ip')->count(),
            'today' => PageView::whereDate('created_at', today())->count(),
            'total' => PageView::count(),
        ];

        return Inertia::render('Home', [
            'population_stats' => $population_stats,
            'visitor_stats' => $visitorStats,
            'featured_services' => Service::where('is_active', true)
                ->orderBy('name')
                ->limit(3)
                ->get(['name', 'slug', 'description']),
            'sliders' => Slider::where('is_published', true)->orderBy('sort_order')->get()->map(fn (Slider $slider) => [
                'title' => $slider->title,
                'image' => asset('storage/' . $slider->image),
                'link_url' => $slider->link_url,
            ]),
            'officials' => Official::where('is_published', true)->orderBy('sort_order')->get()->map(fn (Official $official) => [
                'name' => $official->name,
                'position' => $official->position,
                'photo' => $official->photo ? asset('storage/' . $official->photo) : null,
            ]),
            'villages' => Village::where('is_published', true)->orderBy('sort_order')->get()->map(fn (Village $village) => [
                'name' => $village->name,
                'leader_name' => $village->leader_name,
                'description' => $village->description,
                'photo' => $village->photo ? asset('storage/' . $village->photo) : null,
            ]),
            'profile' => [
                'tentang' => $settings->get('tentang', ''),
                'tentang_img' => $settings->get('tentang_img')
                    ? asset('storage/' . $settings->get('tentang_img'))
                    : null,
                'visi' => $settings->get('visi', ''),
                'misi' => $settings->get('misi', ''),
                'maklumat' => $settings->get('maklumat', ''),
                'nama_camat' => $settings->get('nama_camat', 'Camat Tarakan Tengah'),
                'struktur_organisasi_img' => $settings->get('struktur_organisasi_img')
                    ? asset('storage/' . $settings->get('struktur_organisasi_img'))
                    : null,
                'kelurahan_count' => Village::where('is_published', true)->count(),
            ],
            'contact' => [
                'alamat' => $settings->get('alamat', ''),
                'telepon' => $settings->get('telepon', ''),
                'email' => $settings->get('email', ''),
                'jam_layanan' => $settings->get('jam_layanan', ''),
                'maps_embed_url' => $settings->get('maps_embed_url', ''),
            ],
            'completed_complaints' => Complaint::where('status', ComplaintStatus::Completed)
                ->with('evidenceFiles')
                ->latest()
                ->limit(12)
                ->get()
                ->filter(fn ($c) => $c->evidenceFiles->isNotEmpty())
                ->values()
                ->map(fn ($c) => [
                    'title' => $c->title,
                    'description' => $c->description,
                    'location' => $c->location,
                    'image' => $c->evidenceFiles->first()->url(),
                ]),
        ]);
    }
}
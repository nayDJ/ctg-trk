<?php

namespace App\Modules\Cms\Http\Controllers;

use App\Modules\Complaint\Models\Category;
use App\Modules\Cms\Models\Agenda;
use App\Modules\Cms\Models\Gallery;
use App\Modules\Cms\Models\Message;
use App\Modules\Cms\Models\Post;
use App\Modules\Cms\Models\PpidDocument;
use App\Modules\Cms\Models\Service;
use App\Modules\Cms\Models\Setting;
use App\Modules\Cms\Models\Village;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CmsPublicController
{
    public function berita(Request $request): Response
    {
        $query = trim((string) $request->query('q', ''));

        return Inertia::render('Informasi/BeritaIndex', [
            'posts' => Post::where('is_published', true)
                ->when($query !== '', fn ($q) => $q->where(fn ($w) => $w->where('title', 'like', "%{$query}%")->orWhere('excerpt', 'like', "%{$query}%")))
                ->latest('published_at')
                ->paginate(9)
                ->withQueryString(),
            'query' => $query,
        ]);
    }

    public function beritaShow(Post $post): Response|RedirectResponse
    {
        if (! $post->is_published) {
            abort(404);
        }

        return Inertia::render('Informasi/BeritaShow', [
            'post' => $post->load('author:id,name'),
        ]);
    }

    public function agenda(): Response
    {
        return Inertia::render('Informasi/AgendaIndex', [
            'agendas' => Agenda::where('is_published', true)
                ->where('starts_at', '>=', now()->subDay())
                ->orderBy('starts_at')
                ->get(),
        ]);
    }

    public function galeri(): Response
    {
        return Inertia::render('Informasi/GaleriIndex', [
            'galleries' => Gallery::where('is_published', true)->latest()->get(),
        ]);
    }

    public function dokumen(): Response
    {
        return Inertia::render('Informasi/PpidDocuments', [
            'documents' => PpidDocument::where('is_published', true)
                ->orderBy('category')
                ->get()
                ->map(fn (PpidDocument $doc) => array_merge($doc->toArray(), [
                    'file_url' => asset('storage/' . $doc->file_path),
                ])),
        ]);
    }

    public function layanan(): Response
    {
        return Inertia::render('LayananIndex', [
            'services' => Service::where('is_active', true)->orderBy('name')->get(),
        ]);
    }

    public function layananShow(Service $service): Response
    {
        if (! $service->is_active) {
            abort(404);
        }

        return Inertia::render('LayananShow', ['service' => $service]);
    }

    public function profil(?string $section = null): Response
    {
        $profile = Setting::allValues();
        $structure = $profile->get('struktur_organisasi_img');

        $sectionMap = [
            'tentang' => 'tentang',
            'visi-misi' => 'visi',
            'struktur-organisasi' => 'struktur',
            'kelurahan' => 'kelurahan',
        ];

        $id = $sectionMap[$section ?? 'tentang'] ?? abort(404);

        return Inertia::render('Profile', [
            'section' => $id,
            'profile' => $profile->put('struktur_organisasi_img', $structure ? asset('storage/' . $structure) : null),
            'villages' => Village::where('is_published', true)
                ->orderBy('sort_order')
                ->get()
                ->map(fn (Village $v) => [
                    'name' => $v->name,
                    'leader_name' => $v->leader_name,
                    'description' => $v->description,
                    'photo' => $v->photo ? asset('storage/' . $v->photo) : null,
                ]),
        ]);
    }

    public function kontak(): Response
    {
        return Inertia::render('Contact', [
            'contact' => Setting::allValues(),
        ]);
    }

    public function formulir(): Response
    {
        return Inertia::render('Formulir');
    }

    public function ppid(): Response
    {
        return Inertia::render('PpidProfile');
    }

    public function sp4n(): Response
    {
        return Inertia::render('Sp4nLapor');
    }

    public function kontakStore(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150'],
            'subject' => ['required', 'string', 'max:150'],
            'message' => ['required', 'string', 'max:2000'],
        ]);

        Message::create($validated);

        return redirect()->back()->with('success', 'Pesan berhasil dikirim. Terima kasih atas masukan Anda.');
    }

    public function informasi(): Response
    {
        return Inertia::render('Information');
    }

    public function privasi(): Response
    {
        return Inertia::render('Privacy');
    }
}
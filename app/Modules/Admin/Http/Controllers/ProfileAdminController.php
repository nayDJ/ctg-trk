<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Cms\Models\Setting;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ProfileAdminController
{
    private const PROFILE_KEYS = [
        'tentang', 'tentang_img', 'sejarah', 'visi', 'misi', 'struktur_organisasi_img',
        'kelurahan', 'sambutan_camat', 'tupoksi', 'maklumat', 'nama_camat',
        'jumlah_warga', 'jumlah_rt', 'jumlah_kk',
    ];

    private const CONTACT_KEYS = ['alamat', 'telepon', 'email', 'jam_layanan', 'maps_embed_url'];

    public function index(): Response
    {
        $settings = Setting::allValues();

        return Inertia::render('Admin/Content/Profile', [
            'can_edit' => auth()->user()->isSuperAdmin(),
            'profile' => collect(self::PROFILE_KEYS)->mapWithKeys(fn ($k) => [$k => $settings->get($k, '')]),
            'contact' => collect(self::CONTACT_KEYS)->mapWithKeys(fn ($k) => [$k => $settings->get($k, '')]),
            'preview' => [
                'tentang_img' => $settings->get('tentang_img') ? asset('storage/' . $settings->get('tentang_img')) : null,
                'struktur_organisasi_img' => $settings->get('struktur_organisasi_img') ? asset('storage/' . $settings->get('struktur_organisasi_img')) : null,
            ],
        ]);
    }

    public function update(Request $request): RedirectResponse
    {
        $profileRules = collect(self::PROFILE_KEYS)->mapWithKeys(fn ($k) => [$k => ['nullable', 'string']]);
        $contactRules = collect(self::CONTACT_KEYS)->mapWithKeys(fn ($k) => [$k => ['nullable', 'string']]);
        $contactRules['email'] = ['nullable', 'email', 'max:150'];

        $profile = $request->validate($profileRules->all());
        $contact = $request->validate($contactRules->all());

        $profile = array_map(fn ($v) => $v ?? '', $profile);
        $contact = array_map(fn ($v) => $v ?? '', $contact);

        $profile = $this->storeImage($request, $profile, 'tentang_img_file', 'tentang_img');
        $profile = $this->storeImage($request, $profile, 'struktur_organisasi_img_file', 'struktur_organisasi_img');

        foreach (['tentang_img', 'struktur_organisasi_img'] as $key) {
            if (($profile[$key] ?? '') === '' && ($old = Setting::get($key))) {
                Storage::disk('public')->delete($old);
            }
        }

        Setting::setMany(array_merge($profile, $contact));

        AuditLog::record(auth()->user(), 'update', 'settings', null, ['profile' => count(array_filter($profile)), 'contact' => count(array_filter($contact))]);

        return redirect()->back();
    }

    private function storeImage(Request $request, array $profile, string $fileKey, string $settingKey): array
    {
        if (! $request->hasFile($fileKey)) {
            return $profile;
        }

        $request->validate([$fileKey => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120']]);

        if ($old = Setting::get($settingKey)) {
            Storage::disk('public')->delete($old);
        }

        $profile[$settingKey] = $request->file($fileKey)->store('cms', 'public');

        return $profile;
    }
}
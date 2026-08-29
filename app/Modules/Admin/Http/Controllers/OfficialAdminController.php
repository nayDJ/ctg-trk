<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Cms\Models\Official;
use App\Modules\Cms\Models\Village;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class OfficialAdminController
{
    public function index(): Response
    {
        $canDelete = ! auth()->user()->isUser();
        $isUser = auth()->user()->isUser();

        return Inertia::render('Admin/Content/Officials', [
            'officials' => Official::with('author:id,name')->orderBy('sort_order')->get()->map(function (Official $official) use ($canDelete, $isUser) {
                $isOwner = $official->created_by === auth()->id();

                return array_merge($official->toArray(), [
                    'photo' => $official->photo ? asset('storage/' . $official->photo) : null,
                    'can_edit' => $isOwner || ! $isUser,
                    'can_delete' => $canDelete,
                    'is_owner' => $isOwner,
                    'is_auto' => $official->village_id !== null,
                    'village_name' => $official->village?->name,
                ]);
            }),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'position' => ['required', 'string', 'max:150'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_published' => ['boolean'],
        ]);

        $official = Official::create([
            'name' => $validated['name'],
            'position' => $validated['position'],
            'photo' => $request->hasFile('photo')
                ? $request->file('photo')->store('cms/officials', 'public')
                : null,
            'sort_order' => $request->input('sort_order', 0),
            'is_published' => $request->boolean('is_published'),
            'created_by' => auth()->id(),
        ]);

        AuditLog::record(auth()->user(), 'create', 'official', (string) $official->id, ['name' => $official->name]);

        return redirect()->back();
    }

    public function update(Request $request, Official $official): RedirectResponse
    {
        abort_unless(
            ! $request->user()->isUser() || (int) $official->created_by === (int) $request->user()->id,
            403,
            'Role User hanya dapat mengedit konten yang ia buat sendiri.'
        );

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'position' => ['required', 'string', 'max:150'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_published' => ['boolean'],
        ]);

        if ($request->hasFile('photo')) {
            if ($official->photo) {
                Storage::disk('public')->delete($official->photo);
            }
            $validated['photo'] = $request->file('photo')->store('cms/officials', 'public');
        }

        $official->update([
            'name' => $validated['name'],
            'position' => $validated['position'],
            'photo' => $validated['photo'] ?? $official->photo,
            'sort_order' => $request->input('sort_order', $official->sort_order),
            'is_published' => $request->boolean('is_published'),
        ]);

        AuditLog::record(auth()->user(), 'update', 'official', (string) $official->id, ['name' => $official->name]);

        return redirect()->back();
    }

    public function destroy(Request $request, Official $official): RedirectResponse
    {
        abort_unless(! $request->user()->isUser(), 403, 'Role User tidak dapat menghapus konten.');

        // Lurah otomatis terhubung ke Kelurahan: hapus = kosongkan leader_name kelurahan
        // (event saved pada Village yang menghapus pejabat-nya), agar data publik tetap konsisten.
        if ($official->village_id) {
            $village = Village::find($official->village_id);
            if ($village) {
                $village->update(['leader_name' => null]);
                AuditLog::record($request->user(), 'update', 'village', (string) $village->id, ['name' => $village->name, 'leader_name' => null]);
            }

            return redirect()->back();
        }

        if ($official->photo) {
            Storage::disk('public')->delete($official->photo);
        }
        $official->delete();

        AuditLog::record($request->user(), 'delete', 'official', (string) $official->id);

        return redirect()->back();
    }
}
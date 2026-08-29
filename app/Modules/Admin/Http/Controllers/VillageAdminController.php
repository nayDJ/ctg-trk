<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Cms\Models\Village;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class VillageAdminController
{
    public function index(): Response
    {
        $canDelete = ! auth()->user()->isUser();
        $isUser = auth()->user()->isUser();

        return Inertia::render('Admin/Content/Villages', [
            'villages' => Village::with('author:id,name')->orderBy('sort_order')->get()->map(function (Village $village) use ($canDelete, $isUser) {
                $isOwner = $village->created_by === auth()->id();

                return array_merge($village->toArray(), [
                    'photo' => $village->photo ? asset('storage/' . $village->photo) : null,
                    'can_edit' => $isOwner || ! $isUser,
                    'can_delete' => $canDelete,
                    'is_owner' => $isOwner,
                ]);
            }),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'leader_name' => ['nullable', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:500'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_published' => ['boolean'],
        ]);

        $village = Village::create([
            'name' => $validated['name'],
            'leader_name' => $request->input('leader_name'),
            'description' => $request->input('description'),
            'photo' => $request->hasFile('photo')
                ? $request->file('photo')->store('cms/villages', 'public')
                : null,
            'sort_order' => $request->input('sort_order', 0),
            'is_published' => $request->boolean('is_published'),
            'created_by' => auth()->id(),
        ]);

        AuditLog::record(auth()->user(), 'create', 'village', (string) $village->id, ['name' => $village->name]);

        return redirect()->back();
    }

    public function update(Request $request, Village $village): RedirectResponse
    {
        abort_unless(
            ! $request->user()->isUser() || (int) $village->created_by === (int) $request->user()->id,
            403,
            'Role User hanya dapat mengedit konten yang ia buat sendiri.'
        );

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'leader_name' => ['nullable', 'string', 'max:150'],
            'description' => ['nullable', 'string', 'max:500'],
            'photo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'sort_order' => ['nullable', 'integer', 'min:0', 'max:9999'],
            'is_published' => ['boolean'],
        ]);

        if ($request->hasFile('photo')) {
            if ($village->photo) {
                Storage::disk('public')->delete($village->photo);
            }
            $validated['photo'] = $request->file('photo')->store('cms/villages', 'public');
        }

        $village->update([
            'name' => $validated['name'],
            'leader_name' => $request->input('leader_name'),
            'description' => $request->input('description'),
            'photo' => $validated['photo'] ?? $village->photo,
            'sort_order' => $request->input('sort_order', $village->sort_order),
            'is_published' => $request->boolean('is_published'),
        ]);

        AuditLog::record(auth()->user(), 'update', 'village', (string) $village->id, ['name' => $village->name]);

        return redirect()->back();
    }

    public function destroy(Request $request, Village $village): RedirectResponse
    {
        abort_unless(! $request->user()->isUser(), 403, 'Role User tidak dapat menghapus konten.');

        if ($village->photo) {
            Storage::disk('public')->delete($village->photo);
        }
        $village->delete();

        AuditLog::record(auth()->user(), 'delete', 'village', (string) $village->id);

        return redirect()->back();
    }
}
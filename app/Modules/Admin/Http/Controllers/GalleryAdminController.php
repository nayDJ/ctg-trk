<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Cms\Models\Gallery;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class GalleryAdminController
{
    public function index(): Response
    {
        $isUser = auth()->user()->isUser();

        return Inertia::render('Admin/Content/Galleries', [
            'galleries' => Gallery::latest()->get()->map(function (Gallery $gallery) use ($isUser) {
                $isOwner = $gallery->created_by === auth()->id();

                return array_merge($gallery->toArray(), [
                    'can_edit' => $isOwner || ! $isUser,
                    'can_delete' => ! $isUser,
                    'is_owner' => $isOwner,
                ]);
            }),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'caption' => ['nullable', 'string', 'max:200'],
            'credit' => ['nullable', 'string', 'max:150'],
            'image' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'is_published' => ['boolean'],
        ]);

        $gallery = Gallery::create([
            'caption' => $validated['caption'],
            'credit' => $validated['credit'],
            'image' => $request->file('image')->store('cms/galleries', 'public'),
            'is_published' => $request->boolean('is_published'),
            'created_by' => auth()->id(),
        ]);

        AuditLog::record(auth()->user(), 'create', 'gallery', (string) $gallery->id, ['caption' => $gallery->caption]);

        return redirect()->back();
    }

    public function update(Request $request, Gallery $gallery): RedirectResponse
    {
        abort_unless(
            ! $request->user()->isUser() || $gallery->created_by === $request->user()->id,
            403,
            'Role User hanya dapat mengedit konten yang ia buat sendiri.'
        );

        $validated = $request->validate([
            'caption' => ['nullable', 'string', 'max:200'],
            'credit' => ['nullable', 'string', 'max:150'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:5120'],
            'is_published' => ['boolean'],
        ]);

        if ($request->hasFile('image')) {
            Storage::disk('public')->delete($gallery->image);
            $gallery->image = $request->file('image')->store('cms/galleries', 'public');
        }

        $gallery->update([
            'caption' => $validated['caption'],
            'credit' => $validated['credit'],
            'is_published' => $request->boolean('is_published'),
        ]);

        AuditLog::record(auth()->user(), 'update', 'gallery', (string) $gallery->id, ['caption' => $gallery->caption]);

        return redirect()->back();
    }

    public function destroy(Request $request, Gallery $gallery): RedirectResponse
    {
        abort_unless(! $request->user()->isUser(), 403, 'Role User tidak dapat menghapus konten.');

        Storage::disk('public')->delete($gallery->image);
        $gallery->delete();

        AuditLog::record(auth()->user(), 'delete', 'gallery', (string) $gallery->id);

        return redirect()->back();
    }
}
<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Cms\Models\Agenda;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AgendaAdminController
{
    public function index(): Response
    {
        $isUser = auth()->user()->isUser();

        return Inertia::render('Admin/Content/Agendas', [
            'agendas' => Agenda::latest('starts_at')->get()->map(function (Agenda $agenda) use ($isUser) {
                $isOwner = $agenda->created_by === auth()->id();

                return array_merge($agenda->toArray(), [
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
            'title' => ['required', 'string', 'max:150'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
            'description' => ['nullable', 'string'],
            'location' => ['nullable', 'string', 'max:150'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['nullable', 'date', 'after:starts_at'],
            'is_published' => ['boolean'],
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->store('agendas', 'public');
        }

        $agenda = Agenda::create([
            ...$validated,
            'image_path' => $imagePath,
            'is_published' => $request->boolean('is_published'),
            'created_by' => auth()->id(),
        ]);

        AuditLog::record(auth()->user(), 'create', 'agenda', (string) $agenda->id, ['title' => $agenda->title]);

        return redirect()->back();
    }

    public function update(Request $request, Agenda $agenda): RedirectResponse
    {
        abort_unless(
            ! $request->user()->isUser() || $agenda->created_by === $request->user()->id,
            403,
            'Role User hanya dapat mengedit konten yang ia buat sendiri.'
        );

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:150'],
            'image' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:10240'],
            'description' => ['nullable', 'string'],
            'location' => ['nullable', 'string', 'max:150'],
            'starts_at' => ['required', 'date'],
            'ends_at' => ['nullable', 'date', 'after:starts_at'],
            'is_published' => ['boolean'],
        ]);

        $imagePath = $agenda->image_path;
        if ($request->hasFile('image')) {
            // Hapus gambar lama
            if ($agenda->image_path) {
                \Storage::disk('public')->delete($agenda->image_path);
            }
            $imagePath = $request->file('image')->store('agendas', 'public');
        }

        $agenda->update([
            ...$validated,
            'image_path' => $imagePath,
            'is_published' => $request->boolean('is_published'),
        ]);

        AuditLog::record(auth()->user(), 'update', 'agenda', (string) $agenda->id, ['title' => $agenda->title]);

        return redirect()->back();
    }

    public function destroy(Request $request, Agenda $agenda): RedirectResponse
    {
        abort_unless(! $request->user()->isUser(), 403, 'Role User tidak dapat menghapus konten.');

        $agenda->delete();

        AuditLog::record(auth()->user(), 'delete', 'agenda', (string) $agenda->id);

        return redirect()->back();
    }
}
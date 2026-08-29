<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Cms\Models\PpidDocument;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class PpidDocumentAdminController
{
    public function index(): Response
    {
        $canDelete = ! auth()->user()->isUser();
        $isUser = auth()->user()->isUser();

        return Inertia::render('Admin/Content/PpidDocuments', [
            'documents' => PpidDocument::with('author:id,name')->latest()->get()->map(function (PpidDocument $doc) use ($canDelete, $isUser) {
                $isOwner = $doc->created_by === auth()->id();

                return array_merge($doc->toArray(), [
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
            'title' => ['required', 'string', 'max:200'],
            'category' => ['nullable', 'string', 'max:100'],
            'file' => ['required', 'file', 'mimes:pdf', 'max:10240'],
            'is_published' => ['boolean'],
        ]);

        $doc = PpidDocument::create([
            'title' => $validated['title'],
            'category' => $request->input('category'),
            'file_path' => $request->file('file')->store('ppid/documents', 'public'),
            'is_published' => $request->boolean('is_published'),
            'created_by' => auth()->id(),
        ]);

        AuditLog::record(auth()->user(), 'create', 'ppid_document', (string) $doc->id, ['title' => $doc->title]);

        return redirect()->back();
    }

    public function update(Request $request, PpidDocument $document): RedirectResponse
    {
        abort_unless(
            ! $request->user()->isUser() || (int) $document->created_by === (int) $request->user()->id,
            403,
            'Role User hanya dapat mengedit konten yang ia buat sendiri.'
        );

        $validated = $request->validate([
            'title' => ['required', 'string', 'max:200'],
            'category' => ['nullable', 'string', 'max:100'],
            'file' => ['nullable', 'file', 'mimes:pdf', 'max:10240'],
            'is_published' => ['boolean'],
        ]);

        if ($request->hasFile('file')) {
            if ($document->file_path) {
                Storage::disk('public')->delete($document->file_path);
            }
            $validated['file_path'] = $request->file('file')->store('ppid/documents', 'public');
        }

        $document->update([
            'title' => $validated['title'],
            'category' => $request->input('category'),
            'file_path' => $validated['file_path'] ?? $document->file_path,
            'is_published' => $request->boolean('is_published'),
        ]);

        AuditLog::record(auth()->user(), 'update', 'ppid_document', (string) $document->id, ['title' => $document->title]);

        return redirect()->back();
    }

    public function destroy(Request $request, PpidDocument $document): RedirectResponse
    {
        abort_unless(! $request->user()->isUser(), 403, 'Role User tidak dapat menghapus konten.');

        if ($document->file_path) {
            Storage::disk('public')->delete($document->file_path);
        }
        $document->delete();

        AuditLog::record(auth()->user(), 'delete', 'ppid_document', (string) $document->id);

        return redirect()->back();
    }
}
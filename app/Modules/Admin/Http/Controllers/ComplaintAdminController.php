<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Complaint\Enums\ComplaintStatus;
use App\Modules\Complaint\Models\Complaint;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ComplaintAdminController
{
    public function index(Request $request): Response
    {
        $query = Complaint::with('category')->latest('submitted_at');

        $query->when($request->filled('status'), fn ($q) => $q->where('status', $request->input('status')))
            ->when($request->filled('category'), fn ($q) => $q->where('category_id', $request->input('category')))
            ->when($request->filled('search'), fn ($q) => $q->where(fn ($w) => $w
                ->where('ticket', 'like', "%{$request->input('search')}%")
                ->orWhere('title', 'like', "%{$request->input('search')}%")
                ->orWhere('name', 'like', "%{$request->input('search')}%")));

        $complaints = $query->paginate(15)->withQueryString();

        return Inertia::render('Admin/Complaints/Index', [
            'complaints' => [
                'data' => collect($complaints->items())->map(fn (Complaint $c) => [
                    'id' => $c->id,
                    'ticket' => $c->ticket,
                    'pelapor' => $c->displayName(),
                    'category' => $c->category?->name,
                    'status' => $c->status->label(),
                    'tone' => $c->status->tone(),
                    'submitted_at' => $c->submitted_at->format('d M Y H:i'),
                ]),
                'links' => $complaints->linkCollection(),
            ],
            'filters' => $request->only(['status', 'category', 'search']),
            'statuses' => collect(ComplaintStatus::ordered())->map(fn ($s) => ['value' => $s->value, 'label' => $s->label()]),
            'categories' => \App\Modules\Complaint\Models\Category::orderBy('name')->get(['id', 'name']),
        ]);
    }

    public function show(Complaint $complaint): Response
    {
        $complaint->load(['category', 'histories.admin', 'evidenceFiles', 'followUpFiles']);

        return Inertia::render('Admin/Complaints/Show', [
            'complaint' => [
                'id' => $complaint->id,
                'ticket' => $complaint->ticket,
                'tracking_code' => $complaint->tracking_code,
                'pelapor' => $complaint->is_anonymous ? 'Anonim' : $complaint->name,
                'phone' => $complaint->is_anonymous ? 'Anonim' : $complaint->phone,
                'email' => $complaint->is_anonymous ? 'Anonim' : $complaint->email,
                'address' => $complaint->is_anonymous ? 'Anonim' : $complaint->address,
                'is_anonymous' => $complaint->is_anonymous,
                'category' => $complaint->category?->name,
                'title' => $complaint->title,
                'description' => $complaint->description,
                'location' => $complaint->location,
                'status' => $complaint->status->label(),
                'tone' => $complaint->status->tone(),
                'status_value' => $complaint->status->value,
                'submitted_at' => $complaint->submitted_at->format('d M Y H:i'),
                'evidence' => $complaint->evidenceFiles->map(fn ($f) => ['url' => $f->url(), 'name' => basename($f->path), 'is_image' => str_starts_with($f->mime, 'image/')]),
                'follow_ups' => $complaint->followUpFiles->map(fn ($f) => ['url' => $f->url(), 'name' => basename($f->path), 'is_image' => str_starts_with($f->mime, 'image/')]),
                'histories' => $complaint->histories->map(fn ($h) => [
                    'status' => $h->status->label(),
                    'tone' => $h->status->tone(),
                    'note' => $h->note,
                    'admin' => $h->admin?->name,
                    'changed_at' => $h->changed_at->format('d M Y H:i'),
                ]),
            ],
        ]);
    }

    public function updateStatus(Request $request, Complaint $complaint): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(array_column(ComplaintStatus::ordered(), 'value'))],
            'note' => ['nullable', 'string', 'max:2000'],
        ]);

        if ($validated['status'] === ComplaintStatus::Rejected->value && blank($request->input('note'))) {
            throw ValidationException::withMessages(['note' => 'Catatan wajib diisi saat menolak pengaduan.']);
        }

        DB::transaction(function () use ($complaint, $validated) {
            $complaint->update(['status' => $validated['status']]);
            $complaint->histories()->create([
                'status' => $validated['status'],
                'note' => $validated['note'] ?? null,
                'admin_id' => auth()->id(),
                'changed_at' => now(),
            ]);
        });

        AuditLog::record(auth()->user(), 'update status', 'complaint', $complaint->ticket, ['status' => $validated['status'], 'note' => $validated['note'] ?? null]);

        return redirect()->back();
    }

    public function followUp(Request $request, Complaint $complaint): RedirectResponse
    {
        // Respons + catatan + bukti tindak lanjut (PRD 10)
        $validated = $request->validate([
            'note' => ['required', 'string', 'max:2000'],
            'files' => ['array', 'max:5'],
            'files.*' => ['file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ]);

        DB::transaction(function () use ($request, $complaint, $validated) {
            $complaint->histories()->create([
                'status' => $complaint->status->value,
                'note' => $validated['note'],
                'admin_id' => auth()->id(),
                'changed_at' => now(),
            ]);

            foreach ($request->file('files', []) as $i => $file) {
                $path = $file->store('complaints/follow-ups', 'public');
                if ($path === false) {
                    throw ValidationException::withMessages([
                        "files.{$i}" => 'Gagal menyimpan berkas. Coba lagi atau gunakan berkas lain.',
                    ]);
                }
                $complaint->files()->create([
                    'type' => 'follow_up',
                    'path' => $path,
                    'mime' => $file->getMimeType(),
                    'size' => $file->getSize(),
                ]);
            }
        });

        AuditLog::record(auth()->user(), 'follow up', 'complaint', $complaint->ticket, ['note' => $validated['note']]);

        return redirect()->back();
    }
}
<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\InfoRequest\Enums\InfoRequestStatus;
use App\Modules\InfoRequest\Models\InfoRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class InfoRequestAdminController
{
    public function index(Request $request): Response
    {
        $query = InfoRequest::latest('submitted_at');

        $query->when($request->filled('status'), fn ($q) => $q->where('status', $request->input('status')))
            ->when($request->filled('search'), fn ($q) => $q->where(fn ($w) => $w
                ->where('ticket', 'like', "%{$request->input('search')}%")
                ->orWhere('name', 'like', "%{$request->input('search')}%")
                ->orWhere('request_type', 'like', "%{$request->input('search')}%")));

        $items = $query->paginate(15)->withQueryString();

        return Inertia::render('Admin/InfoRequests/Index', [
            'requests' => [
                'data' => collect($items->items())->map(fn (InfoRequest $r) => [
                    'id' => $r->id,
                    'ticket' => $r->ticket,
                    'name' => $r->name,
                    'request_type' => $r->request_type,
                    'status' => $r->status->label(),
                    'tone' => $r->status->tone(),
                    'submitted_at' => $r->submitted_at->format('d M Y H:i'),
                ]),
                'links' => $items->linkCollection(),
            ],
            'filters' => $request->only(['status', 'search']),
            'statuses' => collect(InfoRequestStatus::ordered())->map(fn ($s) => ['value' => $s->value, 'label' => $s->label()]),
        ]);
    }

    public function show(InfoRequest $infoRequest): Response
    {
        $infoRequest->load(['histories.admin', 'handler', 'followUpFiles']);

        return Inertia::render('Admin/InfoRequests/Show', [
            'request' => [
                'id' => $infoRequest->id,
                'ticket' => $infoRequest->ticket,
                'tracking_code' => $infoRequest->tracking_code,
                'name' => $infoRequest->name,
                'email' => $infoRequest->email,
                'phone' => $infoRequest->phone,
                'request_type' => $infoRequest->request_type,
                'details' => $infoRequest->details,
                'status' => $infoRequest->status->label(),
                'tone' => $infoRequest->status->tone(),
                'status_value' => $infoRequest->status->value,
                'submitted_at' => $infoRequest->submitted_at->format('d M Y H:i'),
                'handler' => $infoRequest->handler?->name,
                'histories' => $infoRequest->histories->map(fn ($h) => [
                    'status' => $h->status->label(),
                    'tone' => $h->status->tone(),
                    'note' => $h->note,
                    'content_link' => $h->content_link,
                    'admin' => $h->admin?->name,
                    'changed_at' => $h->changed_at->format('d M Y H:i'),
                ]),
                'follow_ups' => $infoRequest->followUpFiles->map(fn ($f) => [
                    'url' => $f->url(),
                    'name' => basename($f->path),
                    'is_image' => str_starts_with($f->mime, 'image/'),
                ]),
            ],
        ]);
    }

    public function updateStatus(Request $request, InfoRequest $infoRequest): RedirectResponse
    {
        $validated = $request->validate([
            'status' => ['required', Rule::in(array_column(InfoRequestStatus::ordered(), 'value'))],
            'note' => ['nullable', 'string', 'max:2000'],
            'content_link' => ['nullable', 'url', 'max:500'],
            'files' => ['array', 'max:5'],
            'files.*' => ['file', 'mimes:jpg,jpeg,png,webp,pdf,doc,docx,xls,xlsx,csv,txt', 'max:5120'],
        ]);

        if ($validated['status'] === InfoRequestStatus::Rejected->value && blank($request->input('note'))) {
            throw ValidationException::withMessages(['note' => 'Catatan wajib diisi saat menolak permohonan.']);
        }

        DB::transaction(function () use ($request, $infoRequest, $validated) {
            $infoRequest->update([
                'status' => $validated['status'],
                'handled_by' => auth()->id(),
            ]);
            $infoRequest->histories()->create([
                'status' => $validated['status'],
                'note' => $validated['note'] ?? null,
                'content_link' => $validated['content_link'] ?? null,
                'admin_id' => auth()->id(),
                'changed_at' => now(),
            ]);

            foreach ($request->file('files', []) as $i => $file) {
                $path = $file->store('info-requests/follow-ups', 'public');
                if ($path === false) {
                    throw ValidationException::withMessages([
                        "files.{$i}" => 'Gagal menyimpan berkas. Coba lagi atau gunakan berkas lain.',
                    ]);
                }
                $infoRequest->files()->create([
                    'type' => 'follow_up',
                    'path' => $path,
                    'mime' => $file->getMimeType(),
                    'size' => $file->getSize(),
                ]);
            }
        });

        AuditLog::record(auth()->user(), 'update status', 'info_request', $infoRequest->ticket, ['status' => $validated['status']]);

        return redirect()->back();
    }
}
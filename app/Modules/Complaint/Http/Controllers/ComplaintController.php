<?php

namespace App\Modules\Complaint\Http\Controllers;

use App\Modules\Complaint\Models\Category;
use App\Modules\Complaint\Models\Complaint;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class ComplaintController
{
    private const MAX_FILE_BYTES = 5 * 1024 * 1024; // DS 18: maks 5 MB
    private const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

    public function create(): Response
    {
        return Inertia::render('Pengaduan/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        // Validasi & upload: whitelist MIME + batas ukuran + nama file acak (PRD 17.2)
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:120'],
            'phone' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s]+$/'],
            'email' => ['nullable', 'email', 'max:120'],
            'address' => ['nullable', 'string', 'max:255'],
            'is_anonymous' => ['boolean'],
            'category_id' => ['required', 'exists:categories,id'],
            'title' => ['required', 'string', 'max:190'],
            'description' => ['required', 'string', 'min:20', 'max:5000'],
            'location' => ['nullable', 'string', 'max:255'],
            'evidence' => ['array', 'max:5'],
            'evidence.*' => ['file', 'mimes:jpg,jpeg,png,webp,pdf', 'max:5120'],
        ]);

        $validated['is_anonymous'] = $request->boolean('is_anonymous');
        // Data pelapor tetap tersimpan meski anonim; hanya tampilannya yang disembunyikan (PRD 6).
        $ticket = DB::transaction(function () use ($request, $validated) {
            $complaint = Complaint::create([...$validated, 'submitted_at' => now()]);

            foreach ($request->file('evidence', []) as $i => $file) {
                $path = $file->store('complaints/evidence', 'public');
                if ($path === false) {
                    throw ValidationException::withMessages([
                        "evidence.{$i}" => 'Gagal menyimpan berkas. Coba lagi atau gunakan berkas lain.',
                    ]);
                }
                $complaint->files()->create([
                    'type' => 'evidence',
                    'path' => $path,
                    'mime' => $file->getMimeType(),
                    'size' => $file->getSize(),
                ]);
            }

            $complaint->histories()->create([
                'status' => 'SUBMITTED',
                'changed_at' => now(),
            ]);

            return $complaint;
        });

        return redirect()->route('pengaduan.selesai', $ticket->ticket);
    }

    public function success(string $ticket): Response
    {
        $complaint = Complaint::where('ticket', $ticket)->firstOrFail();

        return Inertia::render('Pengaduan/Success', [
            'ticket' => $complaint->ticket,
            'trackingCode' => $complaint->tracking_code,
        ]);
    }

    public function checkForm(): Response
    {
        return Inertia::render('Pengaduan/Check');
    }

    public function check(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ticket' => ['required', 'string', 'max:22'],
            'tracking_code' => ['required', 'string', 'max:6'],
        ]);

        $complaint = Complaint::with(['category', 'histories', 'followUpFiles', 'evidenceFiles'])
            ->where('ticket', $validated['ticket'])
            ->where('tracking_code', mb_strtoupper($validated['tracking_code']))
            ->first();

        if (! $complaint) {
            throw ValidationException::withMessages([
                'ticket' => 'Nomor tiket atau kode tracking tidak cocok.',
            ]);
        }

        return redirect()->back()->with('tracked', [
            'ticket' => $complaint->ticket,
            'title' => $complaint->title,
            'category' => $complaint->category?->name,
            'location' => $complaint->location,
            'submitted_at' => $complaint->submitted_at->format('d M Y H:i'),
            'description' => $complaint->description,
            'status' => $complaint->status->label(),
            'tone' => $complaint->status->tone(),
            'histories' => $complaint->histories->map(fn ($h) => [
                'status' => $h->status->label(),
                'tone' => $h->status->tone(),
                'note' => $h->note,
                'changed_at' => $h->changed_at->format('d M Y H:i'),
            ]),
            'follow_ups' => $complaint->followUpFiles->map(fn ($f) => [
                'url' => $f->url(),
                'name' => basename($f->path),
                'is_image' => str_starts_with($f->mime, 'image/'),
            ]),
            'evidence' => $complaint->evidenceFiles->map(fn ($f) => [
                'url' => $f->url(),
                'name' => basename($f->path),
                'is_image' => str_starts_with($f->mime, 'image/'),
            ]),
        ]);
    }
}
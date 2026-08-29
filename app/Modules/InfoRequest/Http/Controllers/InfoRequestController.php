<?php

namespace App\Modules\InfoRequest\Http\Controllers;

use App\Modules\InfoRequest\Enums\InfoRequestStatus;
use App\Modules\InfoRequest\Models\InfoRequest;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class InfoRequestController
{
    public function create(): Response
    {
        return Inertia::render('PermohonanInfo/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:150'],
            'phone' => ['nullable', 'string', 'max:20', 'regex:/^[0-9+\-\s]+$/'],
            'request_type' => ['nullable', 'string', 'max:150'],
            'details' => ['required', 'string', 'min:20', 'max:5000'],
        ]);

        $ticket = DB::transaction(function () use ($validated) {
            $request = InfoRequest::create([...$validated, 'status' => InfoRequestStatus::Submitted, 'submitted_at' => now()]);
            $request->histories()->create([
                'status' => $request->status->value,
                'changed_at' => now(),
            ]);

            return $request;
        });

        return redirect()->route('permohonan-info.selesai', $ticket->ticket);
    }

    public function success(string $ticket): Response
    {
        $request = InfoRequest::where('ticket', $ticket)->firstOrFail();

        return Inertia::render('PermohonanInfo/Success', [
            'ticket' => $request->ticket,
            'trackingCode' => $request->tracking_code,
        ]);
    }

    public function checkForm(): Response
    {
        return Inertia::render('PermohonanInfo/Check');
    }

    public function check(Request $request): RedirectResponse
    {
        $validated = $request->validate([
            'ticket' => ['required', 'string', 'max:22'],
            'tracking_code' => ['required', 'string', 'max:6'],
        ]);

        $infoRequest = InfoRequest::with(['histories', 'followUpFiles'])
            ->where('ticket', $validated['ticket'])
            ->where('tracking_code', mb_strtoupper($validated['tracking_code']))
            ->first();

        if (! $infoRequest) {
            throw ValidationException::withMessages([
                'ticket' => 'Nomor tiket atau kode tracking tidak cocok.',
            ]);
        }

        return redirect()->back()->with('tracked', [
            'ticket' => $infoRequest->ticket,
            'name' => mask_name($infoRequest->name),
            'email' => mask_email($infoRequest->email),
            'request_type' => $infoRequest->request_type,
            'details' => $infoRequest->details,
            'submitted_at' => $infoRequest->submitted_at->format('d M Y H:i'),
            'status' => $infoRequest->status->label(),
            'tone' => $infoRequest->status->tone(),
            'histories' => $infoRequest->histories->map(fn ($h) => [
                'status' => $h->status->label(),
                'tone' => $h->status->tone(),
                'note' => $h->note,
                'content_link' => $h->content_link,
                'changed_at' => $h->changed_at->format('d M Y H:i'),
            ]),
            'follow_ups' => $infoRequest->followUpFiles->map(fn ($f) => [
                'url' => $f->url(),
                'name' => basename($f->path),
                'is_image' => str_starts_with($f->mime, 'image/'),
            ]),
        ]);
    }
}
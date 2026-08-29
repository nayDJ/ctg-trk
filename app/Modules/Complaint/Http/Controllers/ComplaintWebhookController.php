<?php

namespace App\Modules\Complaint\Http\Controllers;

use App\Modules\Complaint\Models\Category;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Complaint\Models\ComplaintHistory;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;

class ComplaintWebhookController
{
    private const WEBHOOK_KEY = 'ctg-webhook-2026-secret';
    private const MAX_FILE_BYTES = 5 * 1024 * 1024;
    private const ALLOWED_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];

    public function handle(Request $request): JsonResponse
    {
        // ponytail: hardcode key — env() tidak terbaca di server (OPcache)
        if ($request->header('X-API-Key') !== self::WEBHOOK_KEY) {
            return response()->json(['error' => 'Unauthorized'], 401);
        }

        $data = $request->validate([
            'name'              => 'required|string|max:120',
            'phone'             => 'required|string|max:20',
            'email'             => 'nullable|email|max:120',
            'category'          => 'required|string|max:100',
            'title'             => 'required|string|max:190',
            'description'       => 'required|string|min:5|max:5000',
            'location'          => 'nullable|string|max:255',
            'evidence'          => 'nullable|array|max:5',
            'evidence.*.name'   => 'required_with:evidence|string|max:255',
            'evidence.*.mime'   => 'required_with:evidence|string|max:50',
            'evidence.*.data'   => 'required_with:evidence|string|max:10485760',
        ]);

        $category = Category::where('name', $data['category'])->first();

        if (! $category) {
            return response()->json(['error' => 'Kategori tidak ditemukan: '.$data['category']], 422);
        }

        $complaint = DB::transaction(function () use ($request, $data, $category) {
            $complaint = Complaint::create([
                'name'         => $data['name'],
                'phone'        => $data['phone'],
                'email'        => $data['email'] ?? null,
                'category_id'  => $category->id,
                'title'        => $data['title'],
                'description'  => $data['description'],
                'location'     => $data['location'] ?? null,
                'status'       => 'SUBMITTED',
                'submitted_at' => now(),
            ]);

            foreach ($data['evidence'] ?? [] as $item) {
                $decoded = base64_decode($item['data'], true);
                if ($decoded === false) {
                    continue;
                }

                $ext = match ($item['mime']) {
                    'image/jpeg' => 'jpg',
                    'image/png'  => 'png',
                    'image/webp' => 'webp',
                    'application/pdf' => 'pdf',
                    default => 'bin',
                };

                $filename = bin2hex(random_bytes(16)) . '.' . $ext;
                $path = 'complaints/evidence/' . $filename;

                Storage::disk('public')->put($path, $decoded);

                $complaint->files()->create([
                    'type' => 'evidence',
                    'path' => $path,
                    'mime' => $item['mime'],
                    'size' => strlen($decoded),
                ]);
            }

            ComplaintHistory::create([
                'complaint_id' => $complaint->id,
                'status'       => 'SUBMITTED',
                'changed_at'   => now(),
            ]);

            return $complaint;
        });

        if (! empty($data['email'])) {
            try {
                Mail::to($data['email'])->send(new \App\Modules\Complaint\Mail\ComplaintCreatedMail($complaint));
            } catch (\Throwable) {
                // ponytail: email gagal jangan blokir webhook
            }
        }

        return response()->json([
            'success'       => true,
            'ticket'        => $complaint->ticket,
            'tracking_code' => $complaint->tracking_code,
        ]);
    }
}

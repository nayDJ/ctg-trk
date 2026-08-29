<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Complaint\Enums\ComplaintStatus;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Cms\Models\Message;
use App\Modules\Cms\Models\Official;
use App\Modules\Cms\Models\PpidDocument;
use App\Modules\Cms\Models\Post;
use App\Modules\Cms\Models\Village;
use App\Modules\InfoRequest\Enums\InfoRequestStatus;
use App\Modules\InfoRequest\Models\InfoRequest;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController
{
    public function index(): Response
    {
        // Agregasi di-cache Redis 60 detik (PRD 12.1, DS 28: maks 4 KPI)
        $stats = Cache::remember('admin.dashboard.statistics', 60, function () {
            $byStatus = Complaint::query()
                ->selectRaw('status, COUNT(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status');

            $byCategory = Complaint::query()
                ->join('categories', 'categories.id', '=', 'complaints.category_id')
                ->selectRaw('categories.name, COUNT(*) as total')
                ->groupBy('categories.id', 'categories.name')
                ->orderByDesc('total')
                ->get();

            $monthly = Complaint::query()
                ->selectRaw('DATE_FORMAT(submitted_at, "%Y-%m") as month, COUNT(*) as total')
                ->where('submitted_at', '>=', now()->subMonths(6)->startOfMonth())
                ->groupBy('month')
                ->orderBy('month')
                ->get()
                ->map(fn ($row) => [
                    'month' => \Carbon\Carbon::createFromFormat('Y-m', $row->month)->translatedFormat('M Y'),
                    'total' => (int) $row->total,
                ]);

            $dailyStatus = Complaint::query()
                ->whereDate('submitted_at', now())
                ->selectRaw('status, COUNT(*) as total')
                ->groupBy('status')
                ->pluck('total', 'status');

            $dailyTotal = Complaint::whereDate('submitted_at', now())->count();

            return [
                'total' => Complaint::count(),
                'new' => Complaint::where('status', ComplaintStatus::Submitted)->count(),
                'processing' => Complaint::where('status', ComplaintStatus::Processing)->count(),
                'completed' => Complaint::where('status', ComplaintStatus::Completed)->count(),
                // ponytail: paksa array — Collection/pluck ber-kunci jadi JSON object saat ada data
                'by_status' => $byStatus->toArray(),
                'by_category' => $byCategory->toArray(),
                'monthly' => $monthly->toArray(),
                'daily_status' => $dailyStatus->map(fn ($total, $key) => [
                    'status' => ComplaintStatus::from($key)->label(),
                    'total' => (int) $total,
                ])->values()->toArray(),
                'daily_total' => $dailyTotal,
                'content' => [
                    'berita' => Post::where('is_published', true)->count(),
                    'pejabat' => Official::where('is_published', true)->count(),
                    'kelurahan' => Village::where('is_published', true)->count(),
                    'dokumen' => PpidDocument::where('is_published', true)->count(),
                    'pesan_belum_dibaca' => Message::where('is_read', false)->count(),
                    'permohonan_baru' => InfoRequest::where('status', InfoRequestStatus::Submitted)->count(),
                ],
            ];
        });

        $recent = Complaint::with('category')
            ->latest('submitted_at')
            ->limit(6)
            ->get()
            ->map(fn (Complaint $c) => $this->row($c));

        $unhandled = Complaint::with('category')
            ->unprocessed()
            ->latest('submitted_at')
            ->limit(6)
            ->get()
            ->map(fn (Complaint $c) => $this->row($c));

        return Inertia::render('Admin/Dashboard', [
            'stats' => $stats,
            'recent' => $recent,
            'unhandled' => $unhandled,
            'lastAudit' => AuditLog::with('admin')->latest()->limit(8)->get(),
        ]);
    }

    private function row(Complaint $c): array
    {
        return [
            'id' => $c->id,
            'ticket' => $c->ticket,
            'pelapor' => $c->displayName(),
            'category' => $c->category?->name,
            'status' => $c->status->label(),
            'tone' => $c->status->tone(),
            'submitted_at' => $c->submitted_at->format('d M Y H:i'),
        ];
    }
}
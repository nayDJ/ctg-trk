<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Models\AuditLog;
use App\Modules\Complaint\Enums\ComplaintStatus;
use App\Modules\Complaint\Models\Complaint;
use App\Modules\Cms\Models\Message;
use App\Modules\InfoRequest\Enums\InfoRequestStatus;
use App\Modules\InfoRequest\Models\InfoRequest;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class StatisticsController
{
    public function index(Request $request): Response
    {
        $period = $request->input('period', 'monthly');

        $summary = $this->getSummary($period);
        $complaintByCategory = $this->getComplaintByCategory($period);
        $complaintByStatus = $this->getComplaintByStatus($period);
        $complaintTrend = $this->getComplaintTrend($period);
        $infoRequestByStatus = $this->getInfoRequestByStatus($period);
        $messageTrend = $this->getMessageTrend($period);

        $recentComplaints = Complaint::with('category')
            ->latest('submitted_at')
            ->paginate(10);

        return Inertia::render('Admin/Statistics', [
            'period' => $period,
            'summary' => $summary,
            'complaintByCategory' => $complaintByCategory,
            'complaintByStatus' => $complaintByStatus,
            'complaintTrend' => $complaintTrend,
            'infoRequestByStatus' => $infoRequestByStatus,
            'messageTrend' => $messageTrend,
            'recentComplaints' => [
                'data' => $recentComplaints->getCollection()->map(fn (Complaint $c) => [
                    'id' => $c->id,
                    'ticket' => $c->ticket,
                    'pelapor' => $c->displayName(),
                    'category' => $c->category?->name,
                    'status' => $c->status->label(),
                    'tone' => $c->status->tone(),
                    'submitted_at' => $c->submitted_at->format('d M Y H:i'),
                ]),
                'links' => $recentComplaints->links(),
            ],
        ]);
    }

    private function getRange(string $period): array
    {
        $now = Carbon::now();
        $labels = match ($period) {
            'daily' => [
                'current' => $now->copy()->subDay()->startOfDay(),
                'previous' => $now->copy()->subDays(2)->startOfDay(),
                'previousEnd' => $now->copy()->subDay()->endOfDay(),
                'currentEnd' => $now->copy()->endOfDay(),
                'trend' => $now->copy()->subDays(23)->startOfDay(),
            ],
            'weekly' => [
                'current' => $now->copy()->subWeek()->startOfWeek(),
                'previous' => $now->copy()->subWeeks(2)->startOfWeek(),
                'previousEnd' => $now->copy()->subWeek()->endOfWeek(),
                'currentEnd' => $now->copy()->endOfWeek(),
                'trend' => $now->copy()->subWeeks(11)->startOfWeek(),
            ],
            'yearly' => [
                'current' => $now->copy()->subYear()->startOfYear(),
                'previous' => $now->copy()->subYears(2)->startOfYear(),
                'previousEnd' => $now->copy()->subYear()->endOfYear(),
                'currentEnd' => $now->copy()->endOfYear(),
                'trend' => $now->copy()->subYears(4)->startOfYear(),
            ],
            default => [
                'current' => $now->copy()->subMonth()->startOfMonth(),
                'previous' => $now->copy()->subMonths(2)->startOfMonth(),
                'previousEnd' => $now->copy()->subMonth()->endOfMonth(),
                'currentEnd' => $now->copy()->endOfMonth(),
                'trend' => $now->copy()->subMonths(11)->startOfMonth(),
            ],
        };

        return $labels;
    }

    private function changePercent(int $current, int $previous): float
    {
        if ($previous === 0) {
            return $current > 0 ? 100.0 : 0.0;
        }

        return round((($current - $previous) / $previous) * 100, 1);
    }

    private function getSummary(string $period): array
    {
        $range = $this->getRange($period);

        $complaintsCurrent = Complaint::whereBetween('submitted_at', [$range['current'], $range['currentEnd']])->count();
        $complaintsPrevious = Complaint::whereBetween('submitted_at', [$range['previous'], $range['previousEnd']])->count();

        $infoCurrent = InfoRequest::whereBetween('submitted_at', [$range['current'], $range['currentEnd']])->count();
        $infoPrevious = InfoRequest::whereBetween('submitted_at', [$range['previous'], $range['previousEnd']])->count();

        $messagesCurrent = Message::whereBetween('created_at', [$range['current'], $range['currentEnd']])->count();
        $messagesPrevious = Message::whereBetween('created_at', [$range['previous'], $range['previousEnd']])->count();

        $auditCurrent = AuditLog::whereBetween('created_at', [$range['current'], $range['currentEnd']])->count();
        $auditPrevious = AuditLog::whereBetween('created_at', [$range['previous'], $range['previousEnd']])->count();

        return [
            'complaints' => [
                'current' => $complaintsCurrent,
                'previous' => $complaintsPrevious,
                'change' => $this->changePercent($complaintsCurrent, $complaintsPrevious),
            ],
            'info_requests' => [
                'current' => $infoCurrent,
                'previous' => $infoPrevious,
                'change' => $this->changePercent($infoCurrent, $infoPrevious),
            ],
            'messages' => [
                'current' => $messagesCurrent,
                'previous' => $messagesPrevious,
                'change' => $this->changePercent($messagesCurrent, $messagesPrevious),
            ],
            'audit_logs' => [
                'current' => $auditCurrent,
                'previous' => $auditPrevious,
                'change' => $this->changePercent($auditCurrent, $auditPrevious),
            ],
        ];
    }

    private function getComplaintByCategory(string $period): array
    {
        $range = $this->getRange($period);

        return Complaint::query()
            ->whereBetween('submitted_at', [$range['current'], $range['currentEnd']])
            ->join('categories', 'categories.id', '=', 'complaints.category_id')
            ->selectRaw('categories.name, COUNT(*) as total')
            ->groupBy('categories.id', 'categories.name')
            ->orderByDesc('total')
            ->get()
            ->toArray();
    }

    private function getComplaintByStatus(string $period): array
    {
        $range = $this->getRange($period);

        return Complaint::query()
            ->whereBetween('submitted_at', [$range['current'], $range['currentEnd']])
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->get()
            ->map(fn ($row) => [
                'status' => ($row->status instanceof ComplaintStatus ? $row->status : ComplaintStatus::from($row->status))->label(),
                'total' => (int) $row->total,
            ])
            ->toArray();
    }

    private function getComplaintTrend(string $period): array
    {
        $range = $this->getRange($period);

        $query = Complaint::query()
            ->where('submitted_at', '>=', $range['trend'])
            ->selectRaw($this->getDateTrunc($period) . ' as period, COUNT(*) as total')
            ->groupBy('period')
            ->orderBy('period');

        $infoQuery = InfoRequest::query()
            ->where('submitted_at', '>=', $range['trend'])
            ->selectRaw($this->getDateTrunc($period) . ' as period, COUNT(*) as total')
            ->groupBy('period')
            ->orderBy('period');

        $complaints = $query->get()->pluck('total', 'period')->toArray();
        $infoRequests = $infoQuery->get()->pluck('total', 'period')->toArray();

        $allPeriods = array_unique(array_merge(array_keys($complaints), array_keys($infoRequests)));
        sort($allPeriods);

        return array_map(fn ($p) => [
            'period' => $this->formatPeriod($p, $period),
            'complaints' => $complaints[$p] ?? 0,
            'info_requests' => $infoRequests[$p] ?? 0,
        ], $allPeriods);
    }

    private function getInfoRequestByStatus(string $period): array
    {
        $range = $this->getRange($period);

        return InfoRequest::query()
            ->whereBetween('submitted_at', [$range['current'], $range['currentEnd']])
            ->selectRaw('status, COUNT(*) as total')
            ->groupBy('status')
            ->get()
            ->map(fn ($row) => [
                'status' => ($row->status instanceof InfoRequestStatus ? $row->status : InfoRequestStatus::from($row->status))->label(),
                'total' => (int) $row->total,
            ])
            ->toArray();
    }

    private function getMessageTrend(string $period): array
    {
        $range = $this->getRange($period);

        $data = Message::query()
            ->where('created_at', '>=', $range['trend'])
            ->selectRaw($this->getDateTrunc($period) . ' as period, COUNT(*) as total')
            ->groupBy('period')
            ->orderBy('period')
            ->get()
            ->pluck('total', 'period')
            ->toArray();

        $allPeriods = array_keys($data);
        sort($allPeriods);

        return array_map(fn ($p) => [
            'period' => $this->formatPeriod($p, $period),
            'total' => $data[$p] ?? 0,
        ], $allPeriods);
    }

    private function getDateTrunc(string $period): string
    {
        return match ($period) {
            'daily' => 'DATE_FORMAT(created_at, "%H:00")',
            'weekly' => 'DATE_FORMAT(created_at, "%a %d")',
            'yearly' => 'YEAR(created_at)',
            default => 'DATE_FORMAT(created_at, "%Y-%m")',
        };
    }

    private function formatPeriod(string $value, string $period): string
    {
        return match ($period) {
            'daily' => $value,
            'weekly' => $value,
            'yearly' => (string) $value,
            default => \Carbon\Carbon::createFromFormat('Y-m', $value)->translatedFormat('M Y'),
        };
    }
}

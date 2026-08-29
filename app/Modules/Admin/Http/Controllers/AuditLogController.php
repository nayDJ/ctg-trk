<?php

namespace App\Modules\Admin\Http\Controllers;

use App\Enums\UserRole;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AuditLogController
{
    public function index(Request $request): Response
    {
        $user = auth()->user();
        $query = AuditLog::with('admin')->latest();

        // Filter berdasarkan role user yang login
        if ($user->isSuperAdmin()) {
            // Super admin: lihat SEMUA logs (no filter)
        } elseif ($user->role === UserRole::Admin) {
            // Admin: lihat logs dari admin + user (exclude super_admin)
            $query->whereHas('admin', fn ($q) => 
                $q->whereIn('role', [UserRole::Admin->value, UserRole::User->value])
            );
        } else {
            // User: lihat HANYA logs diri sendiri
            $query->where('admin_id', $user->id);
        }

        $query->when($request->filled('search'), fn ($q) => $q->where(fn ($w) => $w
            ->where('action', 'like', "%{$request->input('search')}%")
            ->orWhere('entity_type', 'like', "%{$request->input('search')}%")
            ->orWhere('entity_id', 'like', "%{$request->input('search')}%")
            ->orWhere('admin_id', $request->input('search'))));

        $logs = $query->paginate(20)->withQueryString();

        return Inertia::render('Admin/AuditLogs/Index', [
            'logs' => [
                'data' => collect($logs->items())->map(fn (AuditLog $l) => [
                    'id' => $l->id,
                    'admin' => $l->admin?->name,
                    'action' => $l->action,
                    'entity' => $l->entity_type ? ($l->entity_type . '#' . $l->entity_id) : null,
                    'details' => $l->details,
                    'ip' => $l->ip,
                    'created_at' => $l->created_at->format('d M Y H:i'),
                ]),
                'links' => $logs->linkCollection(),
            ],
            'filters' => $request->only(['search']),
        ]);
    }
}
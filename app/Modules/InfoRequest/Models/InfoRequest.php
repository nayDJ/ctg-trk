<?php

namespace App\Modules\InfoRequest\Models;

use App\Modules\InfoRequest\Enums\InfoRequestStatus;
use App\Modules\InfoRequest\Support\TicketGenerator;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Cache;

class InfoRequest extends Model
{
    protected $fillable = [
        'ticket', 'tracking_code', 'name', 'email', 'phone',
        'request_type', 'details', 'status', 'submitted_at', 'handled_by',
    ];

    protected $casts = [
        'submitted_at' => 'datetime',
        'status' => InfoRequestStatus::class,
    ];

    public function histories(): HasMany
    {
        return $this->hasMany(InfoRequestHistory::class)->orderBy('changed_at');
    }

    public function files(): HasMany
    {
        return $this->hasMany(InfoRequestFile::class);
    }

    public function followUpFiles(): HasMany
    {
        return $this->files()->where('type', 'follow_up');
    }

    public function handler(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'handled_by');
    }

    protected static function booted(): void
    {
        static::creating(function (InfoRequest $request) {
            $request->ticket = TicketGenerator::ticket();
            $request->tracking_code = TicketGenerator::trackingCode();
        });

        // ponytail: invalidasi statistik dashboard agar selalu sinkron (pola Complaint)
        static::saved(fn () => Cache::forget('admin.dashboard.statistics'));
        static::deleted(fn () => Cache::forget('admin.dashboard.statistics'));
    }
}
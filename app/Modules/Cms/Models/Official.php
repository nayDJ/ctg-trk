<?php

namespace App\Modules\Cms\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Cache;

class Official extends Model
{
    protected $fillable = [
        'name', 'position', 'photo', 'sort_order', 'is_published', 'created_by', 'village_id',
    ];

    protected $casts = ['is_published' => 'boolean'];

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    public function village(): BelongsTo
    {
        return $this->belongsTo(Village::class, 'village_id');
    }

    protected static function booted(): void
    {
        // ponytail: invalidasi statistik dashboard agar selalu sinkron (pola Complaint)
        static::saved(fn () => Cache::forget('admin.dashboard.statistics'));
        static::deleted(fn () => Cache::forget('admin.dashboard.statistics'));
    }
}
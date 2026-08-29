<?php

namespace App\Modules\Cms\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Facades\Cache;

class Message extends Model
{
    protected $fillable = [
        'name', 'email', 'subject', 'message', 'is_read',
    ];

    protected $casts = ['is_read' => 'boolean'];

    protected static function booted(): void
    {
        // ponytail: invalidasi statistik dashboard agar selalu sinkron (pola Complaint)
        static::saved(fn () => Cache::forget('admin.dashboard.statistics'));
        static::deleted(fn () => Cache::forget('admin.dashboard.statistics'));
    }
}
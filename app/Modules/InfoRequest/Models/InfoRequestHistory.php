<?php

namespace App\Modules\InfoRequest\Models;

use App\Modules\InfoRequest\Enums\InfoRequestStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class InfoRequestHistory extends Model
{
    protected $fillable = ['info_request_id', 'status', 'note', 'content_link', 'admin_id', 'changed_at'];

    protected $casts = [
        'status' => InfoRequestStatus::class,
        'changed_at' => 'datetime',
    ];

    public function infoRequest(): BelongsTo
    {
        return $this->belongsTo(InfoRequest::class);
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'admin_id');
    }
}
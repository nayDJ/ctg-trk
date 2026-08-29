<?php

namespace App\Modules\Complaint\Models;

use App\Modules\Complaint\Enums\ComplaintStatus;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ComplaintHistory extends Model
{
    protected $fillable = ['complaint_id', 'status', 'note', 'admin_id', 'changed_at'];

    protected $casts = [
        'status' => ComplaintStatus::class,
        'changed_at' => 'datetime',
    ];

    public function complaint(): BelongsTo
    {
        return $this->belongsTo(Complaint::class);
    }

    public function admin(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'admin_id');
    }
}
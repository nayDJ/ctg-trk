<?php

namespace App\Modules\Cms\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Gallery extends Model
{
    protected $fillable = ['caption', 'image', 'credit', 'is_published', 'created_by'];

    protected $casts = ['is_published' => 'boolean'];

    public function author(): BelongsTo
    {
        return $this->belongsTo(\App\Models\User::class, 'created_by');
    }

    public function imageUrl(): string
    {
        return asset('storage/' . $this->image);
    }
}
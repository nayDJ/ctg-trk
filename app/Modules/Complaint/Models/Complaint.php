<?php

namespace App\Modules\Complaint\Models;

use App\Modules\Complaint\Enums\ComplaintStatus;
use App\Modules\Complaint\Support\TicketGenerator;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Cache;

class Complaint extends Model
{
    use HasFactory;
    protected $fillable = [
        'ticket',
        'tracking_code',
        'category_id',
        'name',
        'phone',
        'email',
        'address',
        'is_anonymous',
        'title',
        'description',
        'location',
        'status',
        'submitted_at',
    ];

    protected $casts = [
        'is_anonymous' => 'boolean',
        'submitted_at' => 'datetime',
        'status' => ComplaintStatus::class,
    ];

    public function category(): BelongsTo
    {
        return $this->belongsTo(Category::class);
    }

    public function histories(): HasMany
    {
        return $this->hasMany(ComplaintHistory::class)->orderBy('changed_at');
    }

    public function files(): HasMany
    {
        return $this->hasMany(ComplaintFile::class);
    }

    public function evidenceFiles(): HasMany
    {
        return $this->files()->where('type', 'evidence');
    }

    public function followUpFiles(): HasMany
    {
        return $this->files()->where('type', 'follow_up');
    }

    public function scopeUnprocessed(Builder $q): Builder
    {
        return $q->whereIn('status', [ComplaintStatus::Submitted, ComplaintStatus::Verified]);
    }

    public function displayName(): string
    {
        if ($this->is_anonymous) {
            return 'Anonim';
        }

        return mask_name($this->name);
    }

    protected static function booted(): void
    {
        static::creating(function (Complaint $complaint) {
            $complaint->ticket = TicketGenerator::ticket();
            $complaint->tracking_code = TicketGenerator::trackingCode();
        });

        // ponytail: invalidasi statistik dashboard pada semua jalur tulis agar selalu sinkron
        static::saved(fn () => Cache::forget('admin.dashboard.statistics'));
        static::deleted(fn () => Cache::forget('admin.dashboard.statistics'));
    }

    // ponytail: factory di namespace root, bukan namespace Modules (konvensi Eloquent)
    protected static function newFactory(): \Database\Factories\ComplaintFactory
    {
        return \Database\Factories\ComplaintFactory::new();
    }
}
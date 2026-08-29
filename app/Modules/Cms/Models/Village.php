<?php

namespace App\Modules\Cms\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;

class Village extends Model
{
    protected $fillable = [
        'name', 'leader_name', 'photo', 'description', 'sort_order', 'is_published', 'created_by',
    ];

    protected $casts = ['is_published' => 'boolean'];

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    protected static function booted(): void
    {
        // ponytail: gabungkan cache invalidation + sinkronisasi Lurah dalam satu callback
        // agar tidak ada konflik antar callback saved.
        static::saved(function (Village $village) {
            Cache::forget('admin.dashboard.statistics');

            // Sinkronisasi Lurah: Kepala Kelurahan otomatis jadi Pejabat berjabatan "Lurah".
            $shouldHaveLeader = $village->leader_name && $village->is_published;

            if ($shouldHaveLeader) {
                Official::updateOrCreate(
                    ['village_id' => $village->id],
                    [
                        'name' => $village->leader_name,
                        'position' => 'Lurah',
                        'sort_order' => $village->sort_order ?? 0,
                        'is_published' => true,
                        'created_by' => $village->created_by,
                    ],
                );
            } else {
                static::deleteLinkedLeader($village);
            }
        });

        static::deleted(fn (Village $village) => Cache::forget('admin.dashboard.statistics') ?: null);
        static::deleted(fn (Village $village) => static::deleteLinkedLeader($village));
    }

    private static function deleteLinkedLeader(Village $village): void
    {
        $official = Official::where('village_id', $village->id)->first();
        if (! $official) {
            return;
        }

        if ($official->photo) {
            Storage::disk('public')->delete($official->photo);
        }
        $official->delete();
    }
}
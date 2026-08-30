<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Menu extends Model
{
    protected $fillable = ['parent_id', 'context', 'label', 'href', 'icon', 'sort_order', 'is_active', 'visibility'];

    protected $casts = [
        'visibility' => 'array',
        'is_active' => 'boolean',
    ];

    public function parent(): BelongsTo
    {
        return $this->belongsTo(self::class, 'parent_id');
    }

    public function children(): HasMany
    {
        return $this->hasMany(self::class, 'parent_id')->orderBy('sort_order');
    }

    public function scopeRoots(Builder $query): Builder
    {
        return $query->whereNull('parent_id');
    }

    public function scopeActive(Builder $query): Builder
    {
        return $query->where('is_active', true);
    }

    public function scopeForRole(Builder $query, string $role): Builder
    {
        return $query->where(fn (Builder $q) => $q->whereJsonContains('visibility', $role)->orWhereNull('visibility'));
    }

    public static function forNavigation(): array
    {
        return [
            'admin' => static::roots()->active()->where('context', 'admin')->orderBy('sort_order')
                ->get()->map(fn (Menu $m) => $m->toAdminArray())->toArray(),
            'public' => static::roots()->active()->where('context', 'public')->orderBy('sort_order')
                ->get()->map(fn (Menu $m) => $m->toPublicArray())->toArray(),
        ];
    }

    public function toAdminArray(): array
    {
        return [
            'id' => $this->id,
            'label' => $this->label,
            'href' => $this->href,
            'icon' => $this->icon,
            'sort_order' => $this->sort_order,
            'is_active' => $this->is_active,
            'visibility' => $this->visibility,
            'children' => $this->children()->active()->orderBy('sort_order')->get()->map(fn (Menu $c) => $c->toAdminArray())->toArray(),
        ];
    }

    public function toPublicArray(): array
    {
        return [
            'id' => $this->id,
            'label' => $this->label,
            'href' => $this->href,
            'icon' => $this->icon,
            'children' => $this->children()->active()->orderBy('sort_order')->get()->map(fn (Menu $c) => $c->toPublicArray())->toArray(),
        ];
    }
}

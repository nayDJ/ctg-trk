<?php

namespace App\Modules\Complaint\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Category extends Model
{
    use HasFactory;
    protected $fillable = ['name', 'slug', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];

    public function complaints(): HasMany
    {
        return $this->hasMany(Complaint::class);
    }

    // ponytail: factory di namespace root, bukan namespace Modules (konvensi Eloquent)
    protected static function newFactory(): \Database\Factories\CategoryFactory
    {
        return \Database\Factories\CategoryFactory::new();
    }
}
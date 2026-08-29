<?php

namespace Database\Factories;

use App\Modules\Complaint\Models\Category;
use Illuminate\Database\Eloquent\Factories\Factory;

class CategoryFactory extends Factory
{
    protected $model = Category::class;

    public function definition(): array
    {
        return [
            'name' => fake()->unique()->word(),
            'slug' => fn (array $a) => \Illuminate\Support\Str::slug($a['name']),
            'is_active' => true,
        ];
    }
}
<?php

namespace Database\Factories;

use App\Modules\Complaint\Models\Category;
use App\Modules\Complaint\Models\Complaint;
use Illuminate\Database\Eloquent\Factories\Factory;

class ComplaintFactory extends Factory
{
    protected $model = Complaint::class;

    public function definition(): array
    {
        return [
            'category_id' => Category::factory(),
            'name' => fake()->name(),
            'phone' => fake()->numerify('08##########'),
            'email' => fake()->safeEmail(),
            'address' => fake()->address(),
            'is_anonymous' => false,
            'title' => fake()->sentence(6),
            'description' => fake()->paragraph(3),
            'location' => fake()->streetAddress(),
            'status' => 'SUBMITTED',
            'submitted_at' => now(),
        ];
    }
}
<?php

namespace Database\Factories;

use App\Models\LearningPath;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<LearningPath>
 */
class LearningPathFactory extends Factory
{
    public function definition(): array
    {
        return [
            'title' => $this->faker->sentence(3),
            'description' => $this->faker->sentence(),
            'level' => 'Beginner → Intermediate',
            'duration_label' => '၃–၄ လ',
            'gradient' => 'linear-gradient(130deg,#0b3b5e,#0ea892)',
            'glyph' => '</>',
            'outcomes' => [$this->faker->sentence()],
            'is_published' => true,
            'sort_order' => 0,
        ];
    }
}

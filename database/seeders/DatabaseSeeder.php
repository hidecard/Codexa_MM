<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call([
            RolesAndPermissionsSeeder::class,
            ServiceCatalogSeeder::class,
            BadgeSeeder::class,
        ]);

        // Demo accounts use known passwords and demo catalog content.
        // Never seed them into production: a re-seed would also reset
        // those accounts' passwords back to the known value.
        if (app()->environment(['local', 'staging', 'testing'])) {
            $this->call([
                UserSeeder::class,
                CourseCatalogSeeder::class,
                LearningPathSeeder::class,
            ]);
        }

        // Public content last: sample blog posts need an author user,
        // which only exists after UserSeeder (demo environments). In
        // production the seeder skips posts when no user exists yet.
        $this->call([
            PublicContentSeeder::class,
        ]);
    }
}

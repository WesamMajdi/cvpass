<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $this->call(PlanSeeder::class);

        // Admin account comes from ADMIN_EMAIL / ADMIN_PASSWORD in .env.
        $email = env('ADMIN_EMAIL');
        $password = env('ADMIN_PASSWORD');

        if ($email && $password) {
            $admin = User::firstOrNew(['email' => $email]);
            $admin->name = $admin->name ?: 'Admin';
            $admin->password = $password;
            $admin->forceFill(['role' => User::ROLE_ADMIN, 'is_active' => true, 'email_verified_at' => now()])->save();
        }
    }
}

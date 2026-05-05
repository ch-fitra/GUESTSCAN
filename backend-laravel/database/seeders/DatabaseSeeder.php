<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create Admin
        User::create([
            'name' => 'Administrator',
            'email' => 'admin@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'status' => 'active',
        ]);

        // Create a Sample User
        User::create([
            'name' => 'Budi Santoso',
            'email' => 'user@gmail.com',
            'password' => Hash::make('password'),
            'role' => 'user',
            'phone' => '08123456789',
            'institution' => 'PT Makmur Jaya',
            'status' => 'active',
        ]);
        
        // Create a Sample Event
        \Illuminate\Support\Facades\DB::table('events')->insert([
            'name' => 'Pameran Hari ke-2',
            'event_date' => date('Y-m-d'),
            'start_time' => '08:00:00',
            'end_time' => '17:00:00',
            'qr_code' => 'EVENT-PAMERAN-H2-' . \Illuminate\Support\Str::random(6),
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            UserSeeder::class,      // This seeds your actual Admin and chab users
            StationSeeder::class,
            FusionSeeder::class,
            TpeSeeder::class,
            SimSeeder::class,
            TpeDeliverySeeder::class,
        ]);
    }
}
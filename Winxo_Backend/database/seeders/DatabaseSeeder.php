<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $this->call([
            UserSeeder::class,
            StationSeeder::class,
            OnduleurSeeder::class,
            FusionSeeder::class,
            TpeSeeder::class,
            SimSeeder::class,
            TpeDeliverySeeder::class,
        ]);
    }
}
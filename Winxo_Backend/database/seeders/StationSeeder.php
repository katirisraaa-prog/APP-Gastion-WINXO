<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class StationSeeder extends Seeder
{
    /**
     * Seed the stations table from the exported SQL file.
     * Only needed if running on a fresh database.
     * If your MySQL already has the data, skip this seeder.
     */
    public function run(): void
    {
        // Path to the SQL dump file (one level up from the Laravel project)
        $sqlPath = base_path('../stations.sql');

        if (file_exists($sqlPath)) {
            $sql = file_get_contents($sqlPath);
            DB::unprepared($sql);
            $this->command->info('Stations seeded from stations.sql');
        } else {
            $this->command->warn('stations.sql not found at: ' . $sqlPath);
            $this->command->info('If your database already has station data, you can skip this seeder.');
        }
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SimSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('sim')->insert([
            ['num_appel' => 6600, 'id_station' => 68, 'sim_serie' => '25255', 'operator' => 'IAM'],
            ['num_appel' => 660646958, 'id_station' => 1, 'sim_serie' => '2528221833', 'operator' => 'Orange'],
            ['num_appel' => 663000333, 'id_station' => 3, 'sim_serie' => '8921203', 'operator' => 'INWI'],
        ]);
    }
}
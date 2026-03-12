<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class SimSeeder extends Seeder
{
    public function run(): void
    {
        // Insert SIM inventory (no id_station — now via pivot table)
        DB::table('sim')->insert([
            ['num_appel' => 6600,      'sim_serie' => '25255',      'operator' => 'IAM'],
            ['num_appel' => 660646958, 'sim_serie' => '2528221833', 'operator' => 'Orange'],
            ['num_appel' => 663000333, 'sim_serie' => '8921203',    'operator' => 'INWI'],
        ]);

        // Seed station_sims pivot (links SIMs to stations via num_appel)
        DB::table('station_sims')->insert([
            ['id_station' => 68, 'id_sim' => 6600],
            ['id_station' => 1,  'id_sim' => 660646958],
            ['id_station' => 3,  'id_sim' => 663000333],
        ]);
    }
}
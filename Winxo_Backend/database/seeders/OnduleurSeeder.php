<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class OnduleurSeeder extends Seeder
{
    public function run(): void
    {
        // Insert Onduleur inventory (linked to stations via pivot)
        DB::table('onduleur')->insert([
            ['id_onduleur' => 1, 'num_serie' => 'OND-001'],
            ['id_onduleur' => 2, 'num_serie' => 'OND-002'],
            ['id_onduleur' => 3, 'num_serie' => 'OND-003'],
            ['id_onduleur' => 4, 'num_serie' => 'OND-004'],
        ]);

        // Seed station_onduleur pivot (links onduleurs to stations)
        DB::table('station_onduleur')->insert([
            ['id_station' => 1,  'id_onduleur' => 1],
            ['id_station' => 2,  'id_onduleur' => 2],
            ['id_station' => 67, 'id_onduleur' => 3],
            ['id_station' => 68, 'id_onduleur' => 4],
        ]);
    }
}

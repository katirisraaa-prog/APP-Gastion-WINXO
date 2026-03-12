<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TpeSeeder extends Seeder
{
    public function run(): void
    {
        // Insert TPE inventory (no id_station — now via pivot table)
        DB::table('tpe')->insert([
            ['ID' => 1, 'num_serie' => 'SN-99001', 'type_TPE' => 'Android'],
            ['ID' => 2, 'num_serie' => 'SN-99002', 'type_TPE' => 'Veriphone'],
            ['ID' => 3, 'num_serie' => 'SN-99003', 'type_TPE' => 'Android'],
            ['ID' => 4, 'num_serie' => 'd110011',  'type_TPE' => 'Veriphone'],
            ['ID' => 5, 'num_serie' => 'SN-99005', 'type_TPE' => 'Android'],
            ['ID' => 6, 'num_serie' => 'SN-99006', 'type_TPE' => 'Veriphone'],
        ]);

        // Seed station_tpe pivot (links TPEs to stations)
        DB::table('station_tpe')->insert([
            ['id_station' => 1,  'id_tpe' => 1],
            ['id_station' => 2,  'id_tpe' => 2],
            ['id_station' => 3,  'id_tpe' => 3],
            ['id_station' => 69, 'id_tpe' => 4],
            ['id_station' => 1,  'id_tpe' => 5],
            ['id_station' => 68, 'id_tpe' => 6],
        ]);
    }
}
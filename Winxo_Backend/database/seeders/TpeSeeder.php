<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TpeSeeder extends Seeder
{
    public function run(): void
    {
        DB::table('tpe')->insert([
            ['ID' => 1, 'id_station' => 1, 'num_serie' => 'SN-99001', 'type_TPE' => 'Android'],
            ['ID' => 2, 'id_station' => 2, 'num_serie' => 'SN-99002', 'type_TPE' => 'Verifone'],
            ['ID' => 3, 'id_station' => 3, 'num_serie' => 'SN-99003', 'type_TPE' => 'Android'],
            ['ID' => 4, 'id_station' => 69, 'num_serie' => 'd110011', 'type_TPE' => 'Veriphone'],
        ]);
    }
}
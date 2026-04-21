<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Socle;

class SocleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $socles = [
            ['id' => 1, 'socle_serie' => 'SOC-001'],
            ['id' => 2, 'socle_serie' => 'SOC-002'],
            ['id' => 3, 'socle_serie' => 'SOC-003'],
            ['id' => 4, 'socle_serie' => 'SOC-004'],
            ['id' => 5, 'socle_serie' => 'SOC-005'],
        ];

        foreach (array_chunk($socles,100) as $chunk) {
            DB::table('socles')->insert($chunk);
        }
        $pivots= [
            [  'id_socle' => 1, 'id_station' => 1],
            [  'id_socle' => 2, 'id_station' => 2],
            [  'id_socle' => 3, 'id_station' => 3],
            [  'id_socle' => 4, 'id_station' => 4],
            [  'id_socle' => 5, 'id_station' => 5],
        ];

        foreach (array_chunk($pivots,100) as $chunk) {
            DB::table('socle_station')->insert($chunk);
        }
    }
}

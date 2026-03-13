<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TpeSeeder extends Seeder
{
    public function run(): void
    {
        // First, temporarily read the predefined counts from the stations
        // so we know how many TPEs to spawn for each station to satisfy the trigger
        $stations = \App\Models\Station::all();
        $tpeId = 1;

        foreach ($stations as $station) {
            $androidCount = $station->nombre_de_tpe_android ?? 0;
            $veriphoneCount = $station->nombre_de_tpe_veriphone ?? 0;

            // Optional: reset the stations' hardcoded counts to 0 so the trigger can recalculate them
            DB::table('stations')->where('numero', $station->numero)->update([
                'nombre_de_tpe_android' => 0,
                'nombre_de_tpe_veriphone' => 0
            ]);

            if ($androidCount > 0 || $veriphoneCount > 0) {
                echo "Seeding Station $station->numero with $androidCount Android and $veriphoneCount Veriphone TPEs...\n";
            }

            // Spawn Android TPEs
            for ($i = 0; $i < $androidCount; $i++) {
                $numSerie = 'SN-AND-' . str_pad($station->numero, 3, '0', STR_PAD_LEFT) . '-' . ($i + 1);
                DB::table('tpe')->insert([
                    'ID' => $tpeId,
                    'num_serie' => $numSerie,
                    'type_TPE' => 'Android'
                ]);
                DB::table('station_tpe')->insert([
                    'id_station' => $station->numero,
                    'id_tpe' => $tpeId
                ]);
                $tpeId++;
            }

            // Spawn Veriphone TPEs
            for ($i = 0; $i < $veriphoneCount; $i++) {
                $numSerie = 'SN-VER-' . str_pad($station->numero, 3, '0', STR_PAD_LEFT) . '-' . ($i + 1);
                DB::table('tpe')->insert([
                    'ID' => $tpeId,
                    'num_serie' => $numSerie,
                    'type_TPE' => 'Veriphone'
                ]);
                DB::table('station_tpe')->insert([
                    'id_station' => $station->numero,
                    'id_tpe' => $tpeId
                ]);
                $tpeId++;
            }
        }
    }
}
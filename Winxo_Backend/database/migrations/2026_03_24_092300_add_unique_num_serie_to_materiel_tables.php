<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        // Clean up duplicates before adding unique constraints.
        // For each table, keep the record with the lowest ID and remove the rest.

        // Onduleur duplicates
        $onduleurDups = DB::select('SELECT num_serie FROM onduleur GROUP BY num_serie HAVING COUNT(*) > 1');
        foreach ($onduleurDups as $dup) {
            $ids = DB::table('onduleur')->where('num_serie', $dup->num_serie)->pluck('id_onduleur')->toArray();
            $keep = array_shift($ids); // keep first
            // Re-link pivot records to the kept ID
            foreach ($ids as $removeId) {
                DB::table('station_onduleur')->where('id_onduleur', $removeId)->update(['id_onduleur' => $keep]);
                DB::table('onduleur')->where('id_onduleur', $removeId)->delete();
            }
        }

        // SIM duplicates
        $simDups = DB::select('SELECT sim_serie FROM sim GROUP BY sim_serie HAVING COUNT(*) > 1');
        foreach ($simDups as $dup) {
            $ids = DB::table('sim')->where('sim_serie', $dup->sim_serie)->pluck('id')->toArray();
            $keep = array_shift($ids);
            foreach ($ids as $removeId) {
                DB::table('station_sims')->where('id_sim', $removeId)->update(['id_sim' => $keep]);
                DB::table('sim')->where('id', $removeId)->delete();
            }
        }

        // Now add unique constraints
        Schema::table('onduleur', function (Blueprint $table) {
            $table->unique('num_serie');
        });

        Schema::table('tpe', function (Blueprint $table) {
            $table->unique('num_serie');
        });

        Schema::table('socle', function (Blueprint $table) {
            $table->unique('socle_serie');
        });

        Schema::table('peplink', function (Blueprint $table) {
            $table->unique('num_serie');
        });

        Schema::table('fibre_optique', function (Blueprint $table) {
            $table->unique('num_serie');
        });

        Schema::table('sim', function (Blueprint $table) {
            $table->unique('sim_serie');
        });
    }

    public function down(): void
    {
        Schema::table('onduleur', function (Blueprint $table) {
            $table->dropUnique(['num_serie']);
        });

        Schema::table('tpe', function (Blueprint $table) {
            $table->dropUnique(['num_serie']);
        });

        Schema::table('socle', function (Blueprint $table) {
            $table->dropUnique(['socle_serie']);
        });

        Schema::table('peplink', function (Blueprint $table) {
            $table->dropUnique(['num_serie']);
        });

        Schema::table('fibre_optique', function (Blueprint $table) {
            $table->dropUnique(['num_serie']);
        });

        Schema::table('sim', function (Blueprint $table) {
            $table->dropUnique(['sim_serie']);
        });
    }
};

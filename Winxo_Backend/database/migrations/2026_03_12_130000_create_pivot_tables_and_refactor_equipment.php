<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates pivot tables for station-equipment linkage and removes
     * id_station from equipment tables (inventory-only).
     * 
     * NOTE: These changes already exist in the live database.
     * The migration uses Schema::hasTable/hasColumn checks to be idempotent.
     */
    public function up(): void
    {
        // Create station_tpe pivot table
        if (!Schema::hasTable('station_tpe')) {
            Schema::create('station_tpe', function (Blueprint $table) {
                $table->unsignedBigInteger('id_station');
                $table->unsignedBigInteger('id_tpe');
                $table->dateTime('date_installation')->useCurrent();
                $table->primary(['id_station', 'id_tpe', 'date_installation']);
                $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
                $table->foreign('id_tpe')->references('ID')->on('tpe')->onDelete('cascade');
            });
        }

        // Create station_onduleur pivot table
        if (!Schema::hasTable('station_onduleur')) {
            Schema::create('station_onduleur', function (Blueprint $table) {
                $table->unsignedBigInteger('id_station');
                $table->integer('id_onduleur');
                $table->dateTime('date_installation')->useCurrent();
                $table->primary(['id_station', 'id_onduleur', 'date_installation']);
                $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
                $table->foreign('id_onduleur')->references('id_onduleur')->on('onduleur')->onDelete('cascade');
            });
        }

        // Create station_sims pivot table
        if (!Schema::hasTable('station_sims')) {
            Schema::create('station_sims', function (Blueprint $table) {
                $table->unsignedBigInteger('id_station');
                $table->unsignedBigInteger('id_sim');
                $table->dateTime('date_installation')->useCurrent();
                $table->primary(['id_station', 'id_sim', 'date_installation']);
                $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
                $table->foreign('id_sim')->references('num_appel')->on('sim')->onDelete('cascade');
            });
        }

        // Create station_fusion pivot table
        if (!Schema::hasTable('station_fusion')) {
            Schema::create('station_fusion', function (Blueprint $table) {
                $table->unsignedBigInteger('id_station');
                $table->unsignedBigInteger('id_fusion');
                $table->dateTime('date_installation')->useCurrent();
                $table->primary(['id_station', 'id_fusion', 'date_installation']);
                $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
                $table->foreign('id_fusion')->references('ID_fusion')->on('fusion')->onDelete('cascade');
            });
        }

        // Remove id_station from equipment tables (now inventory-only)
        if (Schema::hasColumn('tpe', 'id_station')) {
            Schema::table('tpe', function (Blueprint $table) {
                $table->dropForeign(['id_station']);
                $table->dropColumn('id_station');
            });
        }

        if (Schema::hasColumn('onduleur', 'id_station')) {
            Schema::table('onduleur', function (Blueprint $table) {
                $table->dropForeign(['id_station']);
                $table->dropColumn('id_station');
            });
        }

        if (Schema::hasColumn('sim', 'id_station')) {
            Schema::table('sim', function (Blueprint $table) {
                $table->dropForeign(['id_station']);
                $table->dropColumn('id_station');
            });
        }

        if (Schema::hasColumn('fusion', 'id_station')) {
            Schema::table('fusion', function (Blueprint $table) {
                $table->dropForeign(['id_station']);
                $table->dropColumn('id_station');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Drop pivot tables
        Schema::dropIfExists('station_tpe');
        Schema::dropIfExists('station_onduleur');
        Schema::dropIfExists('station_sims');
        Schema::dropIfExists('station_fusion');

        // Re-add id_station to equipment tables
        Schema::table('tpe', function (Blueprint $table) {
            $table->unsignedBigInteger('id_station')->after('ID');
            $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
        });

        Schema::table('onduleur', function (Blueprint $table) {
            $table->unsignedBigInteger('id_station')->after('id_onduleur');
            $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
        });

        Schema::table('sim', function (Blueprint $table) {
            $table->unsignedBigInteger('id_station')->after('num_appel');
            $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
        });

        Schema::table('fusion', function (Blueprint $table) {
            $table->unsignedBigInteger('id_station')->after('ID_fusion');
            $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
        });
    }
};

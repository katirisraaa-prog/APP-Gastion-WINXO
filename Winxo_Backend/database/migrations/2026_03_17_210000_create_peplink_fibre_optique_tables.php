<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Peplink equipment table
        if (!Schema::hasTable('peplink')) {
            Schema::create('peplink', function (Blueprint $table) {
                $table->id('id_peplink');
                $table->string('num_serie', 100)->nullable();
            });
        }

        // Station-Peplink pivot table
        if (!Schema::hasTable('station_peplink')) {
            Schema::create('station_peplink', function (Blueprint $table) {
                $table->unsignedBigInteger('id_station');
                $table->unsignedBigInteger('id_peplink');
                $table->dateTime('date_installation')->useCurrent();
                $table->primary(['id_station', 'id_peplink', 'date_installation']);
                $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
                $table->foreign('id_peplink')->references('id_peplink')->on('peplink')->onDelete('cascade');
            });
        }

        // Fibre Optique equipment table
        if (!Schema::hasTable('fibre_optique')) {
            Schema::create('fibre_optique', function (Blueprint $table) {
                $table->id('id_fibre_optique');
                $table->string('num_serie', 100)->nullable();
            });
        }
        

        // Station-Fibre Optique pivot table
        if (!Schema::hasTable('station_fibre_optique')) {
            Schema::create('station_fibre_optique', function (Blueprint $table) {
                $table->unsignedBigInteger('id_station');
                $table->unsignedBigInteger('id_fibre_optique');
                $table->dateTime('date_installation')->useCurrent();
                $table->primary(['id_station', 'id_fibre_optique', 'date_installation']);
                $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
                $table->foreign('id_fibre_optique')->references('id_fibre_optique')->on('fibre_optique')->onDelete('cascade');
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('station_peplink');
        Schema::dropIfExists('station_fibre_optique');
        Schema::dropIfExists('peplink');
        Schema::dropIfExists('fibre_optique');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     * 
     * Creates the socle table and station_socle pivot table.
     */
    public function up(): void
    {
        if (!Schema::hasTable('socle')) {
            Schema::create('socle', function (Blueprint $table) {
                $table->id();
                $table->string('socle_serie');
            });
        }

        if (!Schema::hasTable('station_socle')) {
            Schema::create('station_socle', function (Blueprint $table) {
                $table->unsignedBigInteger('id_station');
                $table->unsignedBigInteger('socle_id');
                $table->dateTime('date_installed')->useCurrent();
                $table->primary(['id_station', 'socle_id', 'date_installed']);
                $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
                $table->foreign('socle_id')->references('id')->on('socle')->onDelete('cascade');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('station_socle');
        Schema::dropIfExists('socle');
    }
};

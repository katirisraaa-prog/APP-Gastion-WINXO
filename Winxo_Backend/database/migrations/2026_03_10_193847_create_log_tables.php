<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('log_tpe', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('id_tpe');
            $table->string('old_station_id')->nullable();
            $table->string('new_station_id')->nullable();
            $table->timestamps();
        });

        Schema::create('log_fusion', function (Blueprint $table) {
            $table->id();
            $table->unsignedBigInteger('id_fusion');
            $table->string('old_station_id')->nullable();
            $table->string('new_station_id')->nullable();
            $table->timestamps();
        });

        Schema::create('log_sim', function (Blueprint $table) {
            $table->id();
            $table->string('id_sim');
            $table->string('old_station_id')->nullable();
            $table->string('new_station_id')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('log_sim');
        Schema::dropIfExists('log_fusion');
        Schema::dropIfExists('log_tpe');
    }
};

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
        if (!Schema::hasTable('cameras')) {
            Schema::create('cameras', function (Blueprint $table) {
                $table->id();
                $table->string('camera_serie',100);
            });
        }
    // table pivot station_cameras

        if (!Schema::hasTable('station_camera')) {
            Schema::create('station_camera', function (Blueprint $table) {
                $table->unsignedBigInteger('id_station');
                $table->unsignedBigInteger('cameras_id');
                $table->dateTime('date_installed')->useCurrent();
                $table->primary(['id_station', 'cameras_id', 'date_installed']);
                $table->foreign('cameras_id')->references('id')->on('cameras')->onUpdate('cascade')->onDelete('cascade') ;
                $table->foreign('id_station')->references('numero')->on('stations')->onUpdate('cascade')->onDelete('cascade') ;
            });
        }
    }


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cameras');
        Schema::dropIfExists('station_camera');
    }
};

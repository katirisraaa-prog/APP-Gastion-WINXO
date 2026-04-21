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
                $table->timestamps();
            });
    }
    // table pivot station_cameras

        if (!Schema::hasTable('station_camera')) {
            Schema::create('station_camera', function (Blueprint $table) {
                $table->usignedBigInteger('id_station');
                $table->unsignedBigInteger('camera_id');
                $table->date('date_installed')->useCurrent();
                $table->primary(['id_station', 'camera_id', 'date_installed']);
                $table->foreign('camera_id')->references('id')->on('cameras')->onDelete('cascade') ;
                $table->foreign('id_station')->references('id')->on('stations')->onDelete('cascade') ;
                $table->timestamps();
            });
        }
    }


    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('cameras');
        Schema::dropIfExists('camera_station');
    }
};

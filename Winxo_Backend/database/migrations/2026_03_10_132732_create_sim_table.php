<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('sim', function (Blueprint $table) {
            $table->id('num_appel'); // Using this as the primary key based on your DB dump
            $table->unsignedBigInteger('id_station');
            $table->string('sim_serie', 100);
            $table->string('operator', 100);

            $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sim');
    }
};
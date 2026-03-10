<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('fusion', function (Blueprint $table) {
            $table->id('ID_fusion');
            // This links to the 'numero' column on your 'stations' table
            $table->unsignedBigInteger('id_station'); 
            $table->string('num_serie_fusion', 100);
            $table->string('version', 100);

            // Foreign Key Constraint
            $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('fusion');
    }
};  
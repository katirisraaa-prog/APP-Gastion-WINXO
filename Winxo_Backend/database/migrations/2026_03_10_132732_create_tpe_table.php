<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('tpe', function (Blueprint $table) {
            $table->id('ID');
            $table->unsignedBigInteger('id_station');
            $table->string('num_serie', 100);
            $table->string('type_TPE', 100);

            $table->foreign('id_station')->references('numero')->on('stations')->onDelete('cascade');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tpe');
    }
};  
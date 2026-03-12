<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (!Schema::hasTable('onduleur')) {
            Schema::create('onduleur', function (Blueprint $table) {
                $table->integer('id_onduleur')->primary();
                $table->string('num_serie')->nullable();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('onduleur');
    }
};

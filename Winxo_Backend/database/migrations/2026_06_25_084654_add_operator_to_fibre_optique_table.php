<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('fibre_optique', function (Blueprint $table) {
            $table->enum('operator', ['IAM', 'ORANGE', 'INWI'])->nullable()->after('num_serie');
        });
    }

    public function down(): void
    {
        Schema::table('fibre_optique', function (Blueprint $table) {
            $table->dropColumn('operator');
        });
    }
};
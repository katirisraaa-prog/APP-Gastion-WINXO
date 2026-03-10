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
    if (Schema::hasColumn('stations', 'sntr')) {
        Schema::table('stations', function (Blueprint $table) {
            $table->renameColumn('sntr', 'sntl');
        });
    }
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stations', function (Blueprint $table) {
            $table->renameColumn('SNTL', 'SNTR');
        });
    }
};

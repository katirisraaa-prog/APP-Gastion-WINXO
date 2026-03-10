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
        Schema::table('stations', function (Blueprint $table) {
            if (Schema::hasColumn('stations', 'SNTR')) {
                $table->renameColumn('SNTR', 'SNTL');
            }
        });

        Schema::table('stations', function (Blueprint $table) {
            if (Schema::hasColumn('stations', 'SNTL')) {
                $table->boolean('SNTL')->default(false)->nullable()->change();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stations', function (Blueprint $table) {
            if (Schema::hasColumn('stations', 'SNTL')) {
                $table->integer('SNTL')->default(0)->nullable()->change();
                $table->renameColumn('SNTL', 'SNTR');
            }
        });
    }
};

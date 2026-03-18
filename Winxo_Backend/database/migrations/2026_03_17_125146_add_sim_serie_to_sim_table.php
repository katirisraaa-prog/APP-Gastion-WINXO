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
        if (!Schema::hasColumn('sim', 'sim_serie')) {
            Schema::table('sim', function (Blueprint $table) {
                $table->string('sim_serie', 100)->after('num_appel');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('sim', function (Blueprint $table) {
            $table->dropColumn('sim_serie');
        });
    }
};

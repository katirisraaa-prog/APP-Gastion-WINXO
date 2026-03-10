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
        Schema::table('tpe_deliveries', function (Blueprint $table) {
            $table->string('technology_type')->default('TPE')->after('superviseur');
            $table->string('type_tpe')->nullable()->change(); // Make existing ENUM nullable
            
            $table->string('tpe_num_serie')->nullable();
            $table->string('sim_num_appel')->nullable();
            $table->string('sim_serie')->nullable();
            $table->string('sim_operator')->nullable();
            $table->string('fusion_num_serie')->nullable();
            $table->string('fusion_version')->nullable();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('tpe_deliveries', function (Blueprint $table) {
            $table->dropColumn([
                'technology_type',
                'tpe_num_serie',
                'sim_num_appel',
                'sim_serie',
                'sim_operator',
                'fusion_num_serie',
                'fusion_version',
            ]);
        
        });
    }
};

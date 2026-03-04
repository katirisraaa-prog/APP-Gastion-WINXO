<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Only create if it doesn't already exist (for databases with pre-existing data)
        if (!Schema::hasTable('stations')) {
            Schema::create('stations', function (Blueprint $table) {
                $table->integer('numero')->primary();
                $table->string('code_sap', 50)->nullable();
                $table->string('nom_station', 255)->nullable();
                $table->string('type_station', 50)->nullable();
                $table->string('statut_de_la_station', 50)->nullable();
                $table->string('fusion_installe', 10)->nullable();
                $table->string('telejaugeage_installe', 10)->nullable();
                $table->string('fidelite', 10)->nullable();
                $table->integer('nombre_de_tpe_installes')->nullable();
                $table->integer('nombre_de_tpe_android')->nullable();
                $table->integer('nombre_de_tpe_veriphone')->nullable();
                $table->timestamps();
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stations');
    }
};

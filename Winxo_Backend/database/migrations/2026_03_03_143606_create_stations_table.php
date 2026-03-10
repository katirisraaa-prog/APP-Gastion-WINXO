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
        Schema::create('stations', function (Blueprint $table) {
            $table->id('numero'); // Primary Key
            $table->string('code_sap', 50)->nullable();
            $table->string('nom_station', 255)->nullable();
            $table->string('type_station', 50)->nullable();
            $table->string('statut_de_la_station', 50)->nullable();
            $table->string('fusion_installe', 10)->nullable();
            $table->string('telejaugeage_installe', 10)->nullable();
            $table->string('fidelite', 10)->nullable();
            $table->integer('nombre_de_tpe_android')->nullable()->default(0);
            $table->integer('nombre_de_tpe_veriphone')->nullable()->default(0);
            
            // Generated virtual column
            $table->integer('nombre_de_tpe_installes')
                  ->virtualAs('COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)');
            
            // The missing sntl column!
            $table->boolean('sntl')->default(0); 
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('stations');
    }
};
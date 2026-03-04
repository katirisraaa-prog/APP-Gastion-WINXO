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
            $table->dropColumn('nombre_de_tpe_installes');
        });

        Schema::table('stations', function (Blueprint $table) {
            $table->integer('nombre_de_tpe_installes')->storedAs('COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)')->after('fidelite');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('stations', function (Blueprint $table) {
            $table->dropColumn('nombre_de_tpe_installes');
        });

        Schema::table('stations', function (Blueprint $table) {
            $table->integer('nombre_de_tpe_installes')->nullable()->after('fidelite');
        });
    }
};

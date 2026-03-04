<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('tpe_deliveries', function (Blueprint $table) {
            $table->id();
            $table->string('code_sap', 50);
            $table->string('superviseur', 255);
            $table->enum('type_tpe', ['Android', 'Veriphone']);
            $table->enum('livraison_confirmee', ['Oui', 'Non'])->nullable();
            $table->string('token', 64)->unique();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('tpe_deliveries');
    }
};

<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER TABLE station_onduleur DROP FOREIGN KEY station_onduleur_id_onduleur_foreign');
        DB::statement('ALTER TABLE onduleur MODIFY id_onduleur INT NOT NULL AUTO_INCREMENT');
        DB::statement('ALTER TABLE station_onduleur ADD CONSTRAINT station_onduleur_id_onduleur_foreign FOREIGN KEY (id_onduleur) REFERENCES onduleur(id_onduleur) ON DELETE CASCADE');
    }

    public function down(): void
    {
        DB::statement('ALTER TABLE station_onduleur DROP FOREIGN KEY station_onduleur_id_onduleur_foreign');
        DB::statement('ALTER TABLE onduleur MODIFY id_onduleur INT NOT NULL');
        DB::statement('ALTER TABLE station_onduleur ADD CONSTRAINT station_onduleur_id_onduleur_foreign FOREIGN KEY (id_onduleur) REFERENCES onduleur(id_onduleur) ON DELETE CASCADE');
    }
};

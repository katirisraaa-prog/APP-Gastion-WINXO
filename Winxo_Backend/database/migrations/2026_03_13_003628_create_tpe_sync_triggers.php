<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;


return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Drop them first just in case
        DB::unprepared('DROP TRIGGER IF EXISTS trg_station_tpe_insert;');
        DB::unprepared('DROP TRIGGER IF EXISTS trg_station_tpe_delete;');
        DB::unprepared('DROP TRIGGER IF EXISTS trg_station_tpe_update;');

        // After Insert Trigger
        DB::unprepared('
            CREATE TRIGGER trg_station_tpe_insert
            AFTER INSERT ON station_tpe
            FOR EACH ROW
            BEGIN
                DECLARE tpe_type VARCHAR(50);
                
                -- Get the type of the inserted TPE
                SELECT type_TPE INTO tpe_type FROM tpe WHERE ID = NEW.id_tpe;
                
                IF tpe_type = "Android" THEN
                    UPDATE stations SET nombre_de_tpe_android = COALESCE(nombre_de_tpe_android, 0) + 1 WHERE numero = NEW.id_station;
                ELSEIF tpe_type = "Veriphone" THEN
                    UPDATE stations SET nombre_de_tpe_veriphone = COALESCE(nombre_de_tpe_veriphone, 0) + 1 WHERE numero = NEW.id_station;
                END IF;
            END;
        ');

        // After Delete Trigger
        DB::unprepared('
            CREATE TRIGGER trg_station_tpe_delete
            AFTER DELETE ON station_tpe
            FOR EACH ROW
            BEGIN
                DECLARE tpe_type VARCHAR(50);
                
                -- Get the type of the deleted TPE
                SELECT type_TPE INTO tpe_type FROM tpe WHERE ID = OLD.id_tpe;
                
                IF tpe_type = "Android" THEN
                    UPDATE stations SET nombre_de_tpe_android = GREATEST(0, COALESCE(nombre_de_tpe_android, 0) - 1) WHERE numero = OLD.id_station;
                ELSEIF tpe_type = "Veriphone" THEN
                    UPDATE stations SET nombre_de_tpe_veriphone = GREATEST(0, COALESCE(nombre_de_tpe_veriphone, 0) - 1) WHERE numero = OLD.id_station;
                END IF;
            END;
        ');

        // After Update Trigger
        DB::unprepared('
            CREATE TRIGGER trg_station_tpe_update
            AFTER UPDATE ON station_tpe
            FOR EACH ROW
            BEGIN
                DECLARE old_tpe_type VARCHAR(50);
                DECLARE new_tpe_type VARCHAR(50);
                
                -- If the station changed or the TPE changed
                IF OLD.id_station != NEW.id_station OR OLD.id_tpe != NEW.id_tpe THEN
                    -- Deduct from OLD
                    SELECT type_TPE INTO old_tpe_type FROM tpe WHERE ID = OLD.id_tpe;
                    IF old_tpe_type = "Android" THEN
                        UPDATE stations SET nombre_de_tpe_android = GREATEST(0, COALESCE(nombre_de_tpe_android, 0) - 1) WHERE numero = OLD.id_station;
                    ELSEIF old_tpe_type = "Veriphone" THEN
                        UPDATE stations SET nombre_de_tpe_veriphone = GREATEST(0, COALESCE(nombre_de_tpe_veriphone, 0) - 1) WHERE numero = OLD.id_station;
                    END IF;
                    
                    -- Add to NEW
                    SELECT type_TPE INTO new_tpe_type FROM tpe WHERE ID = NEW.id_tpe;
                    IF new_tpe_type = "Android" THEN
                        UPDATE stations SET nombre_de_tpe_android = COALESCE(nombre_de_tpe_android, 0) + 1 WHERE numero = NEW.id_station;
                    ELSEIF new_tpe_type = "Veriphone" THEN
                        UPDATE stations SET nombre_de_tpe_veriphone = COALESCE(nombre_de_tpe_veriphone, 0) + 1 WHERE numero = NEW.id_station;
                    END IF;
                END IF;
            END;
        ');
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        DB::unprepared('DROP TRIGGER IF EXISTS trg_station_tpe_insert;');
        DB::unprepared('DROP TRIGGER IF EXISTS trg_station_tpe_delete;');
        DB::unprepared('DROP TRIGGER IF EXISTS trg_station_tpe_update;');
    }
};

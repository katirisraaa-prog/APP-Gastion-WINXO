<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;

class TpeDeliverySeeder extends Seeder
{
    public function run(): void
    {
        DB::table('tpe_deliveries')->insert([
            ['id' => 5, 'code_sap' => 'M201', 'superviseur' => 'Outassi', 'technology_type' => 'TPE', 'type_tpe' => 'Veriphone', 'livraison_confirmee' => 'Oui', 'token' => '6aV05WFCJdc1wovDTlJS5XvMjbnUnGUgvBLDkKAWIxXuTxvM', 'created_at' => '2026-03-05 08:46:45', 'updated_at' => '2026-03-05 08:47:29', 'sim_num_appel' => null, 'sim_serie' => null, 'sim_operator' => null],
            ['id' => 6, 'code_sap' => 'm201', 'superviseur' => 'Diouri', 'technology_type' => 'TPE', 'type_tpe' => 'Veriphone', 'livraison_confirmee' => 'Oui', 'token' => 'tDeeGKcoFNQ3SWEKPoUllbytxuKfW8yHMrUIP9GZ6UmwKzyK', 'created_at' => '2026-03-06 12:18:38', 'updated_at' => '2026-03-06 12:19:12', 'sim_num_appel' => null, 'sim_serie' => null, 'sim_operator' => null],
            ['id' => 7, 'code_sap' => 'm202', 'superviseur' => 'ahmed', 'technology_type' => 'TPE', 'type_tpe' => 'Veriphone', 'livraison_confirmee' => 'Oui', 'token' => 'pdM1WxSJPXif2dce3HMQiodPWzgUHcQ8LEEEel8kgasK51pL', 'created_at' => '2026-03-06 12:28:17', 'updated_at' => '2026-03-06 12:28:29', 'sim_num_appel' => null, 'sim_serie' => null, 'sim_operator' => null],
            ['id' => 8, 'code_sap' => 'M201', 'superviseur' => 'yassine', 'technology_type' => 'TPE', 'type_tpe' => 'Veriphone', 'livraison_confirmee' => 'Oui', 'token' => 'GzpICz7wNmlXpPBszgB4b1DGsb1X0LzPOt5U9mrBfv8gvuTR', 'created_at' => '2026-03-07 22:51:54', 'updated_at' => '2026-03-07 22:52:15', 'sim_num_appel' => null, 'sim_serie' => null, 'sim_operator' => null],
            ['id' => 9, 'code_sap' => 'm201', 'superviseur' => 'rachid', 'technology_type' => 'TPE', 'type_tpe' => 'Android', 'livraison_confirmee' => 'Non', 'token' => 'uzriOu4m6qcigmX8cckXUON6YQAI9wyh1DqsJrm3u3t8a4b2', 'created_at' => '2026-03-08 17:52:13', 'updated_at' => '2026-03-08 17:52:47', 'sim_num_appel' => null, 'sim_serie' => null, 'sim_operator' => null],
            ['id' => 10, 'code_sap' => 'M201', 'superviseur' => 'haza', 'technology_type' => 'TPE', 'type_tpe' => 'Android', 'livraison_confirmee' => null, 'token' => 'R0KdmGRpAYzmI4lIex4VqhYWi0ZHSnrGm4Y9hyaw8iY3Fkkt', 'created_at' => '2026-03-09 13:54:31', 'updated_at' => '2026-03-09 13:54:31', 'sim_num_appel' => null, 'sim_serie' => null, 'sim_operator' => null],
            ['id' => 11, 'code_sap' => 'M201', 'superviseur' => 'Diouri', 'technology_type' => 'TPE', 'type_tpe' => 'Android', 'livraison_confirmee' => 'Oui', 'token' => 'v0P68HlXX1Mdzrti2eVby9DZsD1hKMuMrObLKVQ5WEU37iNT', 'created_at' => '2026-03-09 21:03:48', 'updated_at' => '2026-03-09 21:04:15', 'sim_num_appel' => null, 'sim_serie' => null, 'sim_operator' => null],
            ['id' => 12, 'code_sap' => 'm203', 'superviseur' => 'adam11', 'technology_type' => 'TPE', 'type_tpe' => 'Veriphone', 'livraison_confirmee' => 'Oui', 'token' => 'k7KlsFOEh2oPj2ECDeHj9l7ujmHXoW0boURawcXpaJzojj8k', 'created_at' => '2026-03-09 23:03:20', 'updated_at' => '2026-03-09 23:03:45', 'sim_num_appel' => null, 'sim_serie' => null, 'sim_operator' => null],
            ['id' => 13, 'code_sap' => 'M201', 'superviseur' => 'hamza', 'technology_type' => 'SIM', 'type_tpe' => 'Android', 'livraison_confirmee' => 'Oui', 'token' => 'AepnHQxDU2v81zgfpxxjDJxYuLpDf5YkyJMEXRUCBzkmJL6N', 'created_at' => '2026-03-10 09:32:38', 'updated_at' => '2026-03-10 09:33:05', 'sim_num_appel' => '660646958', 'sim_serie' => '2528221833', 'sim_operator' => 'Orange'],
        ]);
    }
}
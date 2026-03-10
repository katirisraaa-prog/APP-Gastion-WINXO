<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;

class TpeDelivery extends Model
{
    protected $fillable = [
        'code_sap',
        'superviseur',
        'technology_type',
        'type_tpe',
        'tpe_num_serie',
        'sim_num_appel',
        'sim_serie',
        'sim_operator',
        'fusion_num_serie',
        'fusion_version',
        'livraison_confirmee',
        'token',
    ];

    /**
     * Generate a unique token for the public supervisor link.
     */
    public static function generateToken(): string
    {
        do {
            $token = Str::random(48);
        } while (self::where('token', $token)->exists());

        return $token;
    }
}

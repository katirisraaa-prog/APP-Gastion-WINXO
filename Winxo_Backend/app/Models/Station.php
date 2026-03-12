<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Station extends Model
{
    /**
     * The primary key associated with the table.
     */
    protected $primaryKey = 'numero';

    /**
     * Indicates if the IDs are auto-incrementing.
     */
    public $incrementing = true;

    /**
     * Indicates if the model should be timestamped.
     */
    public $timestamps = false;

    /**
     * Get the route key for the model.
     */
    public function getRouteKeyName(): string
    {
        return 'numero';
    }

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'code_sap',
        'nom_station',
        'type_station',
        'statut_de_la_station',
        'fusion_installe',
        'telejaugeage_installe',
        'fidelite',
        'nombre_de_tpe_android',
        'nombre_de_tpe_veriphone',
        'SNTL',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'SNTL' => 'boolean',
    ];

    public function tpes()
    {
        return $this->hasMany(Tpe::class , 'id_station', 'numero');
    }

    public function fusions()
    {
        return $this->hasMany(Fusion::class , 'id_station', 'numero');
    }

    public function sims()
    {
        return $this->hasMany(Sim::class , 'id_station', 'numero');
    }

    public function onduleurs()
    {
        return $this->hasMany(Onduleur::class , 'id_station', 'numero');
    }
}

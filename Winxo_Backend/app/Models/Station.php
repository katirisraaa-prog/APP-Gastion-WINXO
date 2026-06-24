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
        'sntl_code',
        'adresse_ip',
        'FLAG',
    ];

    /**
     * The attributes that should be cast.
     */
    protected $casts = [
        'SNTL' => 'boolean',
        'sntl_code' => 'string',
        'FLAG' => 'boolean',
    ];

    public function tpes()
    {
        return $this->belongsToMany(Tpe::class, 'station_tpe', 'id_station', 'id_tpe')
                     ->withPivot('date_installation');
    }

    public function fusions()
    {
        return $this->belongsToMany(Fusion::class, 'station_fusion', 'id_station', 'id_fusion')
                     ->withPivot('date_installation');
    }

    public function sims()
    {
        return $this->belongsToMany(
            Sim::class,
            'station_sims',
            'id_station',
            'id_sim',
            'numero',    
            'num_appel'   
        )->withPivot('date_installation');
    }

    public function onduleurs()
    {
        return $this->belongsToMany(Onduleur::class, 'station_onduleur', 'id_station', 'id_onduleur')
                     ->withPivot('date_installation');
    }

    public function socles()
    {
        return $this->belongsToMany(Socle::class, 'station_socle', 'id_station', 'socle_id')
                     ->withPivot('date_installed');
    }

    public function peplinks()
    {
        return $this->belongsToMany(Peplink::class, 'station_peplink', 'id_station', 'id_peplink')
                     ->withPivot('date_installation');
    }

    public function fibreOptiques()
    {
        return $this->belongsToMany(FibreOptique::class, 'station_fibre_optique', 'id_station', 'id_fibre_optique')
                     ->withPivot('date_installation');
    }
    public function cameras()
    {
        return $this->belongsToMany(Camera::class, 'station_camera', 'id_station', 'cameras_id' , 'numero', 'id')
                     ->withPivot('date_installed');
    }
}

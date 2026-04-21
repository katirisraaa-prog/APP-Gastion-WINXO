<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Sim extends Model
{
    protected $table = 'sim';

    protected $primaryKey = 'num_appel'; 
    public $incrementing = false;       
    protected $keyType = 'string';     

    public $timestamps = false;

    protected $fillable = [
        'num_appel',
        'sim_serie',
        'operator',
    ];

public function getIdStationAttribute()
{
    // Retourne l'ID de la première station liée (via la pivot)
    return $this->stations->first(); 
}

    public function stations()
{
    return $this->belongsToMany(
        Station::class,
        'station_sims',
        'id_sim',        
        'id_station',    
        'num_appel',    
        'numero'         
    )->withPivot('date_installation');
}

}
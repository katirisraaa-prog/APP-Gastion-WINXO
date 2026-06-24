<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Fusion extends Model
{
    protected $table = 'fusion';
    protected $primaryKey = 'ID_fusion';
    public $timestamps = false;

    protected $fillable = [
        'num_serie_fusion',
        'serie_old',
        'materiel_old',
        'version',
        'date_changement',
    ];

    protected $appends = ['station', 'id_station'];

    public function getStationAttribute()
    {
        return $this->stations->first();
    }

    public function getIdStationAttribute()
    {
        return $this->stations->first()?->numero;
    }

    public function stations()
    {
        return $this->belongsToMany(Station::class, 'station_fusion', 'id_fusion', 'id_station')
                     ->withPivot('date_installation');
    }
}

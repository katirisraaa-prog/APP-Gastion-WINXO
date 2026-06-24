<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Peplink extends Model
{
    protected $table = 'peplink';
    protected $primaryKey = 'id_peplink';
    public $timestamps = false;

    protected $fillable = [
        'num_serie',
        'point_acces',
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
        return $this->belongsToMany(Station::class, 'station_peplink', 'id_peplink', 'id_station')
                     ->withPivot('date_installation');
    }
}

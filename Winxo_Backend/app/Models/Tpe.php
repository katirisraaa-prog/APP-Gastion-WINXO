<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tpe extends Model
{
    protected $table = 'tpe';
    protected $primaryKey = 'ID';
    public $timestamps = false;

    protected $fillable = [
        'num_serie',
        'type_TPE',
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
        return $this->belongsToMany(Station::class, 'station_tpe', 'id_tpe', 'id_station')
                     ->withPivot('date_installation');
    }
}

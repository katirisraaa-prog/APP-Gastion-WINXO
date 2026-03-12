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
        return $this->belongsToMany(Station::class, 'station_sims', 'id_sim', 'id_station')
                     ->withPivot('date_installation');
    }
}

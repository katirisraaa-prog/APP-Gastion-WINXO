<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class FibreOptique extends Model
{
    protected $table = 'fibre_optique';
    protected $primaryKey = 'id_fibre_optique';
    public $timestamps = false;

    protected $fillable = [
        'num_serie',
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
        return $this->belongsToMany(Station::class, 'station_fibre_optique', 'id_fibre_optique', 'id_station')
                     ->withPivot('date_installation');
    }
}

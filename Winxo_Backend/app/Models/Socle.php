<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Socle extends Model
{
    protected $table = 'socle';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'socle_serie',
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
        return $this->belongsToMany(Station::class, 'station_socle', 'socle_id', 'id_station')
                     ->withPivot('date_installed');
    }
}

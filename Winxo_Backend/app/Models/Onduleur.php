<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Onduleur extends Model
{
    /**
     * The table associated with the model.
     */
    protected $table = 'onduleur';

    /**
     * The primary key associated with the table.
     */
    protected $primaryKey = 'id_onduleur';

    /**
     * Indicates if the model should be timestamped.
     */
    public $timestamps = false;

    /**
     * The attributes that are mass assignable.
     */
    protected $fillable = [
        'num_serie',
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

    /**
     * Get the stations that have this onduleur.
     */
    public function stations()
    {
        return $this->belongsToMany(Station::class, 'station_onduleur', 'id_onduleur', 'id_station')
                     ->withPivot('date_installation');
    }
}

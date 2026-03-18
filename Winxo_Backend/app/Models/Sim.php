<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Sim extends Model
{
    protected $table = 'sim';
    protected $primaryKey = 'id';
    public $timestamps = false;

    protected $fillable = [
        'num_appel',
        'sim_serie',
        'operator',
    ];

    public function stations()
    {
        return $this->belongsToMany(Station::class, 'station_sims', 'id_sim', 'id_station')
                     ->withPivot('date_installation');
    }
}

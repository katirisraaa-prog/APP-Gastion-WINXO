<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LogSim extends Model
{
    protected $table = 'log_sim';

    protected $fillable = [
        'id_sim',
        'old_station_id',
        'new_station_id',
    ];

    public function sim()
    {
        return $this->belongsTo(Sim::class, 'id_sim', 'num_appel');
    }

    public function oldStation()
    {
        return $this->belongsTo(Station::class, 'old_station_id', 'numero');
    }

    public function newStation()
    {
        return $this->belongsTo(Station::class, 'new_station_id', 'numero');
    }
}

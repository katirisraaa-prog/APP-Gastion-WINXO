<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LogTpe extends Model
{
    protected $table = 'log_tpe';

    protected $fillable = [
        'id_tpe',
        'old_station_id',
        'new_station_id',
    ];

    public function tpe()
    {
        return $this->belongsTo(Tpe::class, 'id_tpe', 'ID');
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

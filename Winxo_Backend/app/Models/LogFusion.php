<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LogFusion extends Model
{
    protected $table = 'log_fusion';

    protected $fillable = [
        'id_fusion',
        'old_station_id',
        'new_station_id',
    ];

    public function fusion()
    {
        return $this->belongsTo(Fusion::class, 'id_fusion', 'ID_fusion');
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

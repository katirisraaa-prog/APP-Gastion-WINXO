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
        'id_station',
        'sim_serie',
        'operator',
    ];

    public function station()
    {
        return $this->belongsTo(Station::class , 'id_station', 'numero');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Fusion extends Model
{
    protected $table = 'fusion';
    protected $primaryKey = 'ID_fusion';
    public $timestamps = false;

    protected $fillable = [
        'id_station',
        'num_serie_fusion',
        'version',
    ];

    public function station()
    {
        return $this->belongsTo(Station::class , 'id_station', 'numero');
    }
}

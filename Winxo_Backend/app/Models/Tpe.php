<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Tpe extends Model
{
    protected $table = 'tpe';
    protected $primaryKey = 'ID';
    public $timestamps = false;

    protected $fillable = [
        'id_station',
        'num_serie',
        'type_TPE',
    ];

    public function station()
    {
        return $this->belongsTo(Station::class , 'id_station', 'numero');
    }
}

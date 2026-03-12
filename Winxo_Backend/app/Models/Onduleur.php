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
        'id_station',
        'num_serie',
    ];

    /**
     * Get the station that owns the onduleur.
     */
    public function station()
    {
        return $this->belongsTo(Station::class, 'id_station', 'numero');
    }
}

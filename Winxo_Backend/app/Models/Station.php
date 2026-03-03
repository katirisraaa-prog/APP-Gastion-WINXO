<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Station extends Model
{
protected $fillable = [
    'nom_station', 
    'code_sap',
    'numero', 
    'type_station', 
    'statut_de_la_station', 
    'fusion_installe', 
    'telejaugeage_installe', 
    'fidelite', 
    'nombre_de_tpe_installes', 
    'nombre_de_tpe_android', 
    'nombre_de_tpe_veriphone'
];}

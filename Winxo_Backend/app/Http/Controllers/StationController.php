<?php

namespace App\Http\Controllers;

use App\Models\Station; // Darori had l-import
use Inertia\Inertia;    // Bach i-sift l-data l-React
use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

class StationController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        // Jib ga3 l-stations men la base de données 'winxo_tpe'
        $stations = Station::all();

        return Inertia::render('Stations/Index', [
            'stations' => $stations
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request)
    {
        // Beddelt l-validation bach matchi l-columns dialk f-MySQL
        $validated = $request->validate([
            'nom_station' => 'required|string|max:255',
            'code_sap'    => 'required|string',
            'numero'      => 'required',
            // Zid ga3 l-columns li bghiti t-valider hna
        ]);

        Station::create($validated);

        return redirect()->route('stations.index');
    }

    // Khalli l-functions lokhrin (show, edit, etc.) khawyin daba
}
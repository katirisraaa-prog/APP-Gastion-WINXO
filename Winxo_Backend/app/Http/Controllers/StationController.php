<?php

namespace App\Http\Controllers;

use App\Models\Station;
use Inertia\Inertia;
use Illuminate\Http\Request;

class StationController extends Controller
{
    /**
     * Display a listing of all stations.
     */
    public function index(Request $request)
    {
        $search = $request->query('search', '');
        $status = $request->query('status', 'all');

        // Global stats across all stations (unfiltered)
        $totalStations = Station::count();
        $totalActive = Station::where('statut_de_la_station', 'Opérationnelle')->count();
        $totalTPE = Station::sum('nombre_de_tpe_installes');

        // Build the query for filtering and pagination
        $query = Station::query();

        if ($search) {
            $query->where(function (\Illuminate\Database\Eloquent\Builder $q) use ($search) {
                $q->where('nom_station', 'like', "%{$search}%")
                    ->orWhere('code_sap', 'like', "%{$search}%");
            });
        }

        if ($status === 'active') {
            $query->where('statut_de_la_station', 'Opérationnelle');
        }
        elseif ($status === 'inactive') {
            $query->where('statut_de_la_station', '!=', 'Opérationnelle');
        }

        $stations = $query->paginate(45)->withQueryString();

        return Inertia::render('Stations/Index', [
            'stations' => $stations,
            'filters' => [
                'search' => $search,
                'status' => $status
            ],
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalTPE' => (int)$totalTPE,
            ]
        ]);
    }

    /**
     * Display a single station.
     */
    public function show(Station $station)
    {
        return Inertia::render('Stations/Show', [
            'station' => $station
        ]);
    }

    /**
     * Show the form for creating a new station.
     */
    public function create()
    {
        return Inertia::render('Stations/Create');
    }

    /**
     * Store a newly created station.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code_sap' => 'required|string|max:50',
            'nom_station' => 'required|string|max:255',
            'type_station' => 'nullable|string|max:50',
            'statut_de_la_station' => 'nullable|string|max:50',
            'fusion_installe' => 'nullable|string|max:10',
            'telejaugeage_installe' => 'nullable|string|max:10',
            'fidelite' => 'nullable|string|max:10',
            'nombre_de_tpe_installes' => 'nullable|integer',
            'nombre_de_tpe_android' => 'nullable|integer',
            'nombre_de_tpe_veriphone' => 'nullable|integer',
            'SNTR' => 'nullable|integer',
        ]);

        Station::create($validated);

        return redirect()->route('stations.index');
    }

    /**
     * Update an existing station.
     */
    public function update(Request $request, Station $station)
    {
        $validated = $request->validate([
            'code_sap' => 'required|string|max:50',
            'nom_station' => 'required|string|max:255',
            'type_station' => 'nullable|string|max:50',
            'statut_de_la_station' => 'nullable|string|max:50',
            'fusion_installe' => 'nullable|string|max:10',
            'telejaugeage_installe' => 'nullable|string|max:10',
            'fidelite' => 'nullable|string|max:10',
            'nombre_de_tpe_installes' => 'nullable|integer',
            'nombre_de_tpe_android' => 'nullable|integer',
            'nombre_de_tpe_veriphone' => 'nullable|integer',
            'SNTR' => 'nullable|integer',
        ]);

        $station->update($validated);

        return redirect()->back();
    }

    /**
     * Delete a station.
     */
    public function destroy(Station $station)
    {
        $station->delete();

        return redirect()->route('stations.index');
    }
}
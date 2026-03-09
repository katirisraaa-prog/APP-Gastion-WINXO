<?php

namespace App\Http\Controllers;

use App\Models\Fusion;
use App\Models\Station;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FusionController extends Controller
{
    public function index(Request $request)
    {
        $query = Fusion::with('station');

        if ($request->has('station_id')) {
            $query->where('id_station', $request->station_id);
        }

        $fusions = $query->paginate(10);
        return inertia('Fusions/Index', [
            'fusions' => $fusions,
            'filters' => $request->only(['station_id']),
        ]);
    }

    public function create()
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->orderBy('code_sap')
            ->get();

        return Inertia::render('Fusions/Create', [
            'stations' => $stations
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_station' => 'required|exists:stations,numero',
            'num_serie_fusion' => 'required|string|unique:fusions,num_serie_fusion',
            'version' => 'nullable|string',
        ]);

        Fusion::create($validated);
        return redirect()->route('fusions.index');
    }

    public function edit(Fusion $fusion)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->orderBy('code_sap')
            ->get();

        return Inertia::render('Fusions/Edit', [
            'fusion' => $fusion,
            'stations' => $stations
        ]);
    }

    public function update(Request $request, Fusion $fusion)
    {
        $validated = $request->validate([
            'id_station' => 'required|exists:stations,numero',
            'num_serie_fusion' => 'required|string|unique:fusion,num_serie_fusion,' . $fusion->ID_fusion . ',ID_fusion',
            'version' => 'nullable|string',
        ]);

        $fusion->update($validated);
        return redirect()->route('fusions.index');
    }

    public function destroy(Fusion $fusion)
    {
        $fusion->delete();
        return redirect()->route('fusions.index');
    }
}

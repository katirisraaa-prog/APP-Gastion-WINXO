<?php

namespace App\Http\Controllers;

use App\Models\Tpe;
use App\Models\Station;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TpeController extends Controller
{
    public function index(Request $request)
    {
        $query = Tpe::with('station');

        if ($request->has('station_id')) {
            $query->where('id_station', $request->station_id);
        }

        $tpes = $query->paginate(10);
        return inertia('Tpes/Index', [
            'tpes' => $tpes,
            'filters' => $request->only(['station_id']),
        ]);
    }

    public function create()
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->orderBy('code_sap')
            ->get();

        return Inertia::render('Tpes/Create', [
            'stations' => $stations
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_station' => 'required|exists:stations,numero',
            'num_serie' => 'required|string|unique:tpe,num_serie',
            'type_TPE' => 'required|string',
        ]);

        Tpe::create($validated);
        return redirect()->route('tpes.index');
    }

    public function edit(Tpe $tpe)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->orderBy('code_sap')
            ->get();

        return Inertia::render('Tpes/Edit', [
            'tpe' => $tpe,
            'stations' => $stations
        ]);
    }

    public function update(Request $request, Tpe $tpe)
    {
        $validated = $request->validate([
            'id_station' => 'required|exists:stations,numero',
            'num_serie' => 'required|string|unique:tpe,num_serie,' . $tpe->ID . ',ID',
            'type_TPE' => 'required|string',
        ]);

        $tpe->update($validated);
        return redirect()->route('tpes.index');
    }

    public function destroy(Tpe $tpe)
    {
        $tpe->delete();
        return redirect()->route('tpes.index');
    }
}

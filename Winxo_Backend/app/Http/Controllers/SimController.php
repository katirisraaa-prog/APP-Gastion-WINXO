<?php

namespace App\Http\Controllers;

use App\Models\Sim;
use App\Models\Station;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SimController extends Controller
{
    public function index(Request $request)
    {
        $query = Sim::with('station');

        if ($request->has('station_id')) {
            $query->where('id_station', $request->station_id);
        }

        $sims = $query->paginate(10);
        return inertia('Sims/Index', [
            'sims' => $sims,
            'filters' => $request->only(['station_id']),
        ]);
    }

    public function create()
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->orderBy('code_sap')
            ->get();

        return Inertia::render('Sims/Create', [
            'stations' => $stations
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'num_appel' => 'required|string|unique:sims,num_appel',
            'id_station' => 'required|exists:stations,numero',
            'sim_serie' => 'required|string|unique:sims,sim_serie',
            'operator' => 'required|in:IAM,ORANGE,INWI',
        ]);

        Sim::create($validated);
        return redirect()->route('sims.index');
    }

    public function edit(Sim $sim)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->orderBy('code_sap')
            ->get();

        return Inertia::render('Sims/Edit', [
            'sim' => $sim,
            'stations' => $stations
        ]);
    }

    public function update(Request $request, Sim $sim)
    {
        $validated = $request->validate([
            'num_appel' => 'required|string|unique:sims,num_appel,' . $sim->num_appel . ',num_appel',
            'id_station' => 'required|exists:stations,numero',
            'sim_serie' => 'required|string|unique:sims,sim_serie,' . $sim->num_appel . ',num_appel',
            'operator' => 'required|in:IAM,ORANGE,INWI',
        ]);

        if ($validated['num_appel'] !== $sim->num_appel) {
            $sim->delete();
            Sim::create($validated);
        }
        else {
            $sim->update($validated);
        }

        return redirect()->route('sims.index');
    }

    public function destroy(Sim $sim)
    {
        $sim->delete();
        return redirect()->route('sims.index');
    }
}

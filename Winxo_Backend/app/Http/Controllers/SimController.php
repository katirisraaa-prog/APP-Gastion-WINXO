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
        $query = Sim::with('stations');

        if ($request->has('station_id') && $request->station_id) {
            $query->whereHas('stations', function ($q) use ($request) {
                $q->where('stations.numero', $request->station_id);
            });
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
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();

        return Inertia::render('Sims/Create', [
            'stations' => $stations
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'num_appel' => 'required|string|unique:sim,num_appel',
            'id_station' => 'required|exists:stations,numero',
            'sim_serie' => 'required|string|unique:sim,sim_serie',
            'operator' => 'required|in:IAM,ORANGE,INWI',
        ]);

        $sim = Sim::create([
            'num_appel' => $validated['num_appel'],
            'sim_serie' => $validated['sim_serie'],
            'operator' => $validated['operator'],
        ]);
        $sim->stations()->attach($validated['id_station']);
        return redirect()->route('sims.index');
    }

    public function edit(Sim $sim)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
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
            'num_appel' => 'required|string|unique:sim,num_appel,' . $sim->num_appel . ',num_appel',
            'id_station' => 'required|exists:stations,numero',
            'sim_serie' => 'required|string|unique:sim,sim_serie,' . $sim->num_appel . ',num_appel',
            'operator' => 'required|in:IAM,ORANGE,INWI',
        ]);

        if ($validated['num_appel'] !== $sim->num_appel) {
            // Need to handle id change carefully
            $oldStations = $sim->stations()->pluck('stations.numero')->toArray();
            $sim->delete();
            $newSim = Sim::create([
                'num_appel' => $validated['num_appel'],
                'sim_serie' => $validated['sim_serie'],
                'operator' => $validated['operator'],
            ]);
            $newSim->stations()->sync($oldStations);
            // Additionally sync the new station id if not already in oldStations
            $newSim->stations()->syncWithoutDetaching([$validated['id_station']]);
        }
        else {
            $sim->update([
                'sim_serie' => $validated['sim_serie'],
                'operator' => $validated['operator'],
            ]);
            $sim->stations()->sync([$validated['id_station']]);
        }

        return redirect()->route('sims.index');
    }

    public function destroy(Sim $sim)
    {
        $sim->delete();
        return redirect()->route('sims.index');
    }
}

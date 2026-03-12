<?php

namespace App\Http\Controllers;

use App\Models\Fusion;
use App\Models\LogFusion;
use App\Models\LogSim;
use App\Models\LogTpe;
use App\Models\Sim;
use App\Models\Station;
use App\Models\Tpe;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TransferController extends Controller
{
    public function create()
    {
        $stations = Station::all();
        return Inertia::render('Transferts/Create', [
            'stations' => $stations,
        ]);
    }

    public function getItems(Request $request)
    {
        $technology = $request->query('technology');
        
        if ($technology === 'TPE') {
            $items = Tpe::with('station')->get()->map(function($tpe) {
                return [
                    'id' => $tpe->ID,
                    'serial' => $tpe->num_serie,
                    'station' => $tpe->station,
                    'station_id' => $tpe->id_station,
                ];
            });
            return response()->json($items);
        }

        if ($technology === 'Fusion') {
            $items = Fusion::with('station')->get()->map(function($fusion) {
                return [
                    'id' => $fusion->ID_fusion,
                    'serial' => $fusion->num_serie_fusion,
                    'station' => $fusion->station,
                    'station_id' => $fusion->id_station,
                ];
            });
            return response()->json($items);
        }

        if ($technology === 'SIM') {
            $items = Sim::with('station')->get()->map(function($sim) {
                return [
                    'id' => $sim->num_appel,
                    'serial' => $sim->sim_serie,
                    'station' => $sim->station,
                    'station_id' => $sim->id_station,
                ];
            });
            return response()->json($items);
        }

        return response()->json([]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'technology' => 'required|string|in:TPE,Fusion,SIM',
            'item_id' => 'required',
            'new_station_id' => 'required|string|exists:stations,numero',
        ]);

        if ($validated['technology'] === 'TPE') {
            $tpe = Tpe::findOrFail($validated['item_id']);
            $oldStationId = $tpe->id_station;
            
            // Log it
            LogTpe::create([
                'id_tpe' => $tpe->ID,
                'old_station_id' => $oldStationId,
                'new_station_id' => $validated['new_station_id'],
            ]);

            // Update item
            $tpe->update(['id_station' => $validated['new_station_id']]);
        }

        if ($validated['technology'] === 'Fusion') {
            $fusion = Fusion::findOrFail($validated['item_id']);
            $oldStationId = $fusion->id_station;
            
            // Log it
            LogFusion::create([
                'id_fusion' => $fusion->ID_fusion,
                'old_station_id' => $oldStationId,
                'new_station_id' => $validated['new_station_id'],
            ]);

            // Update item
            $fusion->update(['id_station' => $validated['new_station_id']]);
        }

        if ($validated['technology'] === 'SIM') {
            $sim = Sim::findOrFail($validated['item_id']);
            $oldStationId = $sim->id_station;
            
            // Log it
            LogSim::create([
                'id_sim' => $sim->num_appel,
                'old_station_id' => $oldStationId,
                'new_station_id' => $validated['new_station_id'],
            ]);

            // Update item
            $sim->update(['id_station' => $validated['new_station_id']]);
        }

        return redirect()->back()->with('success', 'Transfert effectué avec succès.');
    }
}

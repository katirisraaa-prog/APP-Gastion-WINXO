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
        $stations = Station::where('FLAG', true)->get();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();

        // Fetch transfer logs from all three log tables
        $logTpes = LogTpe::with(['tpe', 'oldStation', 'newStation'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($log) {
                return [
                    'id' => 'tpe_' . $log->id,
                    'technology' => 'TPE',
                    'serial' => $log->tpe?->num_serie ?? '—',
                    'old_station' => $log->oldStation ? ($log->oldStation->code_sap . ' - ' . $log->oldStation->nom_station) : '—',
                    'new_station' => $log->newStation ? ($log->newStation->code_sap . ' - ' . $log->newStation->nom_station) : '—',
                    'date' => $log->created_at?->format('d/m/Y H:i'),
                    'timestamp' => $log->created_at?->timestamp ?? 0,
                ];
            });

        $logFusions = LogFusion::with(['fusion', 'oldStation', 'newStation'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($log) {
                return [
                    'id' => 'fusion_' . $log->id,
                    'technology' => 'Fusion',
                    'serial' => $log->fusion?->num_serie_fusion ?? '—',
                    'old_station' => $log->oldStation ? ($log->oldStation->code_sap . ' - ' . $log->oldStation->nom_station) : '—',
                    'new_station' => $log->newStation ? ($log->newStation->code_sap . ' - ' . $log->newStation->nom_station) : '—',
                    'date' => $log->created_at?->format('d/m/Y H:i'),
                    'timestamp' => $log->created_at?->timestamp ?? 0,
                ];
            });

        $logSims = LogSim::with(['sim', 'oldStation', 'newStation'])
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($log) {
                return [
                    'id' => 'sim_' . $log->id,
                    'technology' => 'SIM',
                    'serial' => $log->sim?->sim_serie ?? '—',
                    'old_station' => $log->oldStation ? ($log->oldStation->code_sap . ' - ' . $log->oldStation->nom_station) : '—',
                    'new_station' => $log->newStation ? ($log->newStation->code_sap . ' - ' . $log->newStation->nom_station) : '—',
                    'date' => $log->created_at?->format('d/m/Y H:i'),
                    'timestamp' => $log->created_at?->timestamp ?? 0,
                ];
            });

        $logs = $logTpes->concat($logFusions)->concat($logSims)
            ->sortByDesc('timestamp')
            ->values();

        return Inertia::render('Transferts/Create', [
            'stations' => $stations,
            'logs' => $logs,
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ], 
        ]);
    }

    public function getItems(Request $request)
    {
        $technology = $request->query('technology');
        
        if ($technology === 'TPE') {
            $items = Tpe::with('stations')->get()->map(function($tpe) {
                return [
                    'id' => $tpe->ID,
                    'serial' => $tpe->num_serie,
                    'station' => $tpe->stations->first(),
                    'station_id' => $tpe->stations->first()?->numero,
                ];
            });
            return response()->json($items);
        }

        if ($technology === 'Fusion') {
            $items = Fusion::with('stations')->get()->map(function($fusion) {
                return [
                    'id' => $fusion->ID_fusion,
                    'serial' => $fusion->num_serie_fusion,
                    'station' => $fusion->stations->first(),
                    'station_id' => $fusion->stations->first()?->numero,
                ];
            });
            return response()->json($items);
        }

        if ($technology === 'SIM') {
            $items = Sim::with('stations')->get()->map(function($sim) {
                return [
                    'id' => $sim->num_appel,
                    'serial' => $sim->sim_serie,
                    'station' => $sim->stations->first(),
                    'station_id' => $sim->stations->first()?->numero,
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
            'new_station_id' => 'required|exists:stations,numero',
        ]);

        if ($validated['technology'] === 'TPE') {
            $tpe = Tpe::findOrFail($validated['item_id']);
            $oldStationId = $tpe->stations()->first()?->numero;
            
            // Log it
            LogTpe::create([
                'id_tpe' => $tpe->ID,
                'old_station_id' => $oldStationId,
                'new_station_id' => $validated['new_station_id'],
            ]);

            // Update item
            $tpe->stations()->sync([$validated['new_station_id']]);
        }

        if ($validated['technology'] === 'Fusion') {
            $fusion = Fusion::findOrFail($validated['item_id']);
            $oldStationId = $fusion->stations()->first()?->numero;
            
            // Log it
            LogFusion::create([
                'id_fusion' => $fusion->ID_fusion,
                'old_station_id' => $oldStationId,
                'new_station_id' => $validated['new_station_id'],
            ]);

            // Update item
            $fusion->stations()->sync([$validated['new_station_id']]);
        }

        if ($validated['technology'] === 'SIM') {
            $sim = Sim::findOrFail($validated['item_id']);
            $oldStationId = $sim->stations()->first()?->numero;
            
            // Log it
            LogSim::create([
                'id_sim' => $sim->num_appel,
                'old_station_id' => $oldStationId,
                'new_station_id' => $validated['new_station_id'],
            ]);

            // Update item
            $sim->stations()->sync([$validated['new_station_id']]);
        }

        return redirect()->back()->with('success', 'Transfert effectué avec succès.');
    }
}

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
        $search    = $request->query('search', '');
        $operator  = $request->query('operator', 'all');
        $sortBy    = $request->query('sort_by', '');
        $sortDir   = $request->query('sort_dir', 'asc');

        $totalSims    = Sim::count();
        $totalIAM     = Sim::where('operator', 'IAM')->count();
        $totalOrange  = Sim::where('operator', 'ORANGE')->count();
        $totalInwi    = Sim::where('operator', 'INWI')->count();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        $query = Sim::with('stations');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('num_appel', 'like', "%{$search}%")
                  ->orWhere('sim_serie', 'like', "%{$search}%")
                  ->orWhere('operator', 'like', "%{$search}%")
                  ->orWhereHas('stations', function ($sq) use ($search) {
                      $sq->where('nom_station', 'like', "%{$search}%")
                         ->orWhere('code_sap', 'like', "%{$search}%");
                  });
            });
        }

        if ($operator !== 'all') {
            $query->where('operator', $operator);
        }

        $allowedSorts = ['num_appel', 'operator', 'sim_serie'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'desc' ? 'desc' : 'asc');
        }

        $sims = $query->paginate(45)->withQueryString();

        $chartData = [
            'IAM'    => $totalIAM,
            'ORANGE' => $totalOrange,
            'INWI'   => $totalInwi,
        ];

        return Inertia::render('Sims/Index', [
            'sims'    => $sims,
            'filters' => [
                'search'   => $search,
                'operator' => $operator,
                'sort_by'  => $sortBy,
                'sort_dir' => $sortDir,
            ],
            'stats' => [
                'totalSims'   => $totalSims,
                'totalIAM'    => $totalIAM,
                'totalOrange' => $totalOrange,
                'totalInwi'   => $totalInwi,
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
            'chartData' => $chartData,
        ]);
    }

    public function create()
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();

        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();

        return Inertia::render('Sims/Create', [
            'stations' => $stations,
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'num_appel' => 'nullable|string|unique:sim,num_appel',
            'id_station' => 'nullable|exists:stations,numero',
            'sim_serie' => 'required|string|unique:sim,sim_serie',
            'operator' => 'required|in:IAM,ORANGE,INWI',
        ]);

        $sim = Sim::create([
            'num_appel' => $validated['num_appel'] ?? null,
            'sim_serie' => $validated['sim_serie'],
            'operator'  => $validated['operator'],
        ]);
        if (!empty($validated['id_station'])) {
            $sim->stations()->attach($validated['id_station']);
        }
        return redirect()->route('sims.index');
    }

    public function edit(Sim $sim)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        return Inertia::render('Sims/Edit', [
            'sim' => $sim,
            'stations' => $stations,
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
        ]);
    }

    public function update(Request $request, Sim $sim)
    {
        $validated = $request->validate([
            'num_appel'  => 'nullable|string|unique:sim,num_appel,' . $sim->id . ',id',
            'id_station' => 'nullable|exists:stations,numero',
            'sim_serie'  => 'required|string|unique:sim,sim_serie,' . $sim->id . ',id',
            'operator'   => 'required|in:IAM,ORANGE,INWI',
        ]);

        $sim->update([
            'num_appel' => $validated['num_appel'] ?? null,
            'sim_serie' => $validated['sim_serie'],
            'operator'  => $validated['operator'],
        ]);
        if (!empty($validated['id_station'])) {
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

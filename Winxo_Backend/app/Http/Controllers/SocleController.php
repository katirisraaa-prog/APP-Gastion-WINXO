<?php

namespace App\Http\Controllers;

use App\Models\Socle;
use App\Models\Station;
use Illuminate\Http\Request;
use Inertia\Inertia;

class SocleController extends Controller
{
    public function index(Request $request)
    {
        $search  = $request->query('search', '');
        $sortBy  = $request->query('sort_by', '');
        $sortDir = $request->query('sort_dir', 'asc');

        $totalSocles = Socle::count();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();

        $query = Socle::with('stations');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('socle_serie', 'like', "%{$search}%")
                  ->orWhereHas('stations', function ($sq) use ($search) {
                      $sq->where('nom_station', 'like', "%{$search}%")
                         ->orWhere('code_sap', 'like', "%{$search}%");
                  });
            });
        }

        $allowedSorts = ['socle_serie'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'desc' ? 'desc' : 'asc');
        }

        $socles = $query->paginate(45)->withQueryString();

        return Inertia::render('Socles/Index', [
            'socles'  => $socles,
            'filters' => [
                'search'   => $search,
                'sort_by'  => $sortBy,
                'sort_dir' => $sortDir,
            ],
            'stats' => [
                'totalSocles' => $totalSocles,
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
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
        return Inertia::render('Socles/Create', [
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
            'id_station'  => 'nullable|exists:stations,numero',
            'socle_serie' => 'required|string|unique:socle,socle_serie',
        ]);

        $socle = Socle::create(['socle_serie' => $validated['socle_serie']]);
        if (!empty($validated['id_station'])) {
            $socle->stations()->attach($validated['id_station']);
        }
        return redirect()->route('socles.index');
    }

    public function edit(Socle $socle)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        return Inertia::render('Socles/Edit', [
            'socle'    => $socle,
            'stations' => $stations,
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
        ]);
    }

    public function update(Request $request, Socle $socle)
    {
        $validated = $request->validate([
            'id_station'  => 'nullable|exists:stations,numero',
            'socle_serie' => 'required|string|unique:socle,socle_serie,' . $socle->id . ',id',
        ]);

        $socle->update(['socle_serie' => $validated['socle_serie']]);
        if (!empty($validated['id_station'])) {
            $socle->stations()->sync([$validated['id_station']]);
        }
        return redirect()->route('socles.index');
    }

    public function destroy(Socle $socle)
    {
        $socle->delete();
        return redirect()->route('socles.index');
    }
}

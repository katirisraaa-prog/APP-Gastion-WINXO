<?php

namespace App\Http\Controllers;

use App\Models\Onduleur;
use App\Models\Station;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OnduleurController extends Controller
{
    public function index(Request $request)
    {
        $search  = $request->query('search', '');
        $sortBy  = $request->query('sort_by', '');
        $sortDir = $request->query('sort_dir', 'asc');

        $totalOnduleurs = Onduleur::count();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();

        $query = Onduleur::with('stations');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('num_serie', 'like', "%{$search}%")
                  ->orWhereHas('stations', function ($sq) use ($search) {
                      $sq->where('nom_station', 'like', "%{$search}%")
                         ->orWhere('code_sap', 'like', "%{$search}%");
                  });
            });
        }

        $allowedSorts = ['num_serie'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'desc' ? 'desc' : 'asc');
        }

        $onduleurs = $query->paginate(45)->withQueryString();

        return Inertia::render('Onduleurs/Index', [
            'onduleurs' => $onduleurs,
            'filters'   => [
                'search'   => $search,
                'sort_by'  => $sortBy,
                'sort_dir' => $sortDir,
            ],
            'stats' => [
                'totalOnduleurs' => $totalOnduleurs,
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
        return Inertia::render('Onduleurs/Create', [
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
            'id_station' => 'nullable|exists:stations,numero',
            'num_serie'  => 'required|string|unique:onduleur,num_serie',
        ]);

        $onduleur = Onduleur::create([
            'num_serie' => $validated['num_serie'],
        ]);
        if (!empty($validated['id_station'])) {
            $onduleur->stations()->attach($validated['id_station']);
        }
        return redirect()->route('onduleurs.index');
    }

    public function edit(Onduleur $onduleur)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        return Inertia::render('Onduleurs/Edit', [
            'onduleur' => $onduleur,
            'stations' => $stations,
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
        ]);
    }

    public function update(Request $request, Onduleur $onduleur)
    {
        $validated = $request->validate([
            'id_station' => 'nullable|exists:stations,numero',
            'num_serie'  => 'required|string|unique:onduleur,num_serie,' . $onduleur->id_onduleur . ',id_onduleur',
        ]);

        $onduleur->update(['num_serie' => $validated['num_serie']]);
        if (!empty($validated['id_station'])) {
            $onduleur->stations()->sync([$validated['id_station']]);
        }
        return redirect()->route('onduleurs.index');
    }

    public function destroy(Onduleur $onduleur)
    {
        $onduleur->delete();
        return redirect()->route('onduleurs.index');
    }
}

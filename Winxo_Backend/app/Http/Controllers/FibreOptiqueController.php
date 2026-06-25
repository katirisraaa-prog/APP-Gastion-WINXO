<?php

namespace App\Http\Controllers;

use App\Models\FibreOptique;
use App\Models\Station;
use Illuminate\Http\Request;
use Inertia\Inertia;

class FibreOptiqueController extends Controller
{
    public function index(Request $request)
    {
        $search  = $request->query('search', '');
        $sortBy  = $request->query('sort_by', '');
        $sortDir = $request->query('sort_dir', 'asc');

        $totalFibres = FibreOptique::count();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();

        $query = FibreOptique::with('stations');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('num_serie', 'like', "%{$search}%")
                  ->orWhereHas('stations', function ($sq) use ($search) {
                      $sq->where('nom_station', 'like', "%{$search}%")
                         ->orWhere('code_sap', 'like', "%{$search}%");
                  });
            });
        }

        $allowedSorts = ['num_serie' , 'operator'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'desc' ? 'desc' : 'asc');
        }

        $fibres = $query->paginate(45)->withQueryString();

        return Inertia::render('FibresOptiques/Index', [
            'fibres' => $fibres,
            'filters'   => [
                'search'   => $search,
                'sort_by'  => $sortBy,
                'sort_dir' => $sortDir,
            ],
            'stats' => [
                'totalFibres' => $totalFibres,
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
        return Inertia::render('FibresOptiques/Create', [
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
            'num_serie'  => 'required|string|unique:fibre_optique,num_serie',
            'operator'   => 'nullable|in:IAM,ORANGE,INWI',
        ]);

        $fibre = FibreOptique::create([
            'num_serie' => $validated['num_serie'],
            'operator' => $validated['operator'] ?? null,
        ]);
        if (!empty($validated['id_station'])) {
            $fibre->stations()->attach($validated['id_station']);
        }
        return redirect()->route('fibres-optiques.index');
    }

    public function edit(FibreOptique $fibre_optique)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        return Inertia::render('FibresOptiques/Edit', [
            'fibre' => $fibre_optique,
            'stations' => $stations,
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
        ]);
    }

    public function update(Request $request, FibreOptique $fibre_optique)
    {
        $validated = $request->validate([
            'id_station' => 'nullable|exists:stations,numero',
            'num_serie'  => 'required|string|unique:fibre_optique,num_serie,' . $fibre_optique->id_fibre_optique . ',id_fibre_optique',
            'operator'   => 'nullable|in:IAM,ORANGE,INWI',
        ]);

        $fibre_optique->update([
            'num_serie' => $validated['num_serie'],
            'operator' => $validated['operator'] ?? null,
        ]);
        if (!empty($validated['id_station'])) {
            $fibre_optique->stations()->sync([$validated['id_station']]);
        }
        return redirect()->route('fibres-optiques.index');
    }

    public function destroy(FibreOptique $fibre_optique)
    {
        $fibre_optique->delete();
        return redirect()->route('fibres-optiques.index');
    }
}

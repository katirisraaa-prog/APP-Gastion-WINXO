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
        $search  = $request->query('search', '');
        $sortBy  = $request->query('sort_by', '');
        $sortDir = $request->query('sort_dir', 'asc');

        $totalFusions = Fusion::count();

        $query = Fusion::with('stations');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('num_serie_fusion', 'like', "%{$search}%")
                  ->orWhere('version', 'like', "%{$search}%")
                  ->orWhereHas('stations', function ($sq) use ($search) {
                      $sq->where('nom_station', 'like', "%{$search}%")
                         ->orWhere('code_sap', 'like', "%{$search}%");
                  });
            });
        }

        $allowedSorts = ['num_serie_fusion', 'version'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'desc' ? 'desc' : 'asc');
        }

        $fusions = $query->paginate(45)->withQueryString();

        return Inertia::render('Fusions/Index', [
            'fusions' => $fusions,
            'filters' => [
                'search'   => $search,
                'sort_by'  => $sortBy,
                'sort_dir' => $sortDir,
            ],
            'stats' => [
                'totalFusions' => $totalFusions,
            ],
        ]);
    }

    public function create()
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();

        return Inertia::render('Fusions/Create', [
            'stations' => $stations
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_station'      => 'nullable|exists:stations,numero',
            'num_serie_fusion' => 'required|string|unique:fusion,num_serie_fusion',
            'version'         => 'nullable|string',
        ]);

        $fusion = Fusion::create([
            'num_serie_fusion' => $validated['num_serie_fusion'],
            'version'          => $validated['version'],
        ]);
        if (!empty($validated['id_station'])) {
            $fusion->stations()->attach($validated['id_station']);
        }
        return redirect()->route('fusions.index');
    }

    public function edit(Fusion $fusion)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();

        return Inertia::render('Fusions/Edit', [
            'fusion'   => $fusion,
            'stations' => $stations
        ]);
    }

    public function update(Request $request, Fusion $fusion)
    {
        $validated = $request->validate([
            'id_station'      => 'nullable|exists:stations,numero',
            'num_serie_fusion' => 'required|string|unique:fusion,num_serie_fusion,' . $fusion->ID_fusion . ',ID_fusion',
            'version'         => 'nullable|string',
        ]);

        $fusion->update([
            'num_serie_fusion' => $validated['num_serie_fusion'],
            'version'          => $validated['version'],
        ]);
        if (!empty($validated['id_station'])) {
            $fusion->stations()->sync([$validated['id_station']]);
        }
        return redirect()->route('fusions.index');
    }

    public function destroy(Fusion $fusion)
    {
        $fusion->delete();
        return redirect()->route('fusions.index');
    }
}

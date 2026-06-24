<?php

namespace App\Http\Controllers;

use App\Models\Peplink;
use App\Models\Station;
use Illuminate\Http\Request;
use Inertia\Inertia;

class PeplinkController extends Controller
{
    public function index(Request $request)
    {
        $search  = $request->query('search', '');
        $sortBy  = $request->query('sort_by', '');
        $sortDir = $request->query('sort_dir', 'asc');

        $totalPeplinks = Peplink::count();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();

        $query = Peplink::with('stations');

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

        $peplinks = $query->paginate(45)->withQueryString();

        return Inertia::render('Peplinks/Index', [
            'peplinks' => $peplinks,
            'filters'   => [
                'search'   => $search,
                'sort_by'  => $sortBy,
                'sort_dir' => $sortDir,
            ],
            'stats' => [
                'totalPeplinks' => $totalPeplinks,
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
        return Inertia::render('Peplinks/Create', [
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
            'id_station'   => 'nullable|exists:stations,numero',
            'num_serie'    => 'required|string|unique:peplink,num_serie',
            'point_acces'  => 'nullable|string|max:100',
        ]);

        $peplink = Peplink::create([
            'num_serie'   => $validated['num_serie'],
            'point_acces' => $validated['point_acces'] ?? null,
        ]);

        if (!empty($validated['id_station'])) {
            $peplink->stations()->attach($validated['id_station']);
        }
        return redirect()->route('peplinks.index');
    }

    public function edit(Peplink $peplink)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        return Inertia::render('Peplinks/Edit', [
            'peplink' => $peplink,
            'stations' => $stations,
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
        ]);
    }

    public function update(Request $request, Peplink $peplink)
    {
        $validated = $request->validate([
            'id_station'   => 'nullable|exists:stations,numero',
            'num_serie'    => 'required|string|unique:peplink,num_serie,' . $peplink->id_peplink . ',id_peplink',
            'point_acces'  => 'nullable|string|max:100',
        ]);

        $peplink->update([
            'num_serie'   => $validated['num_serie'],
            'point_acces' => $validated['point_acces'] ?? null,
        ]);
        if (!empty($validated['id_station'])) {
            $peplink->stations()->sync([$validated['id_station']]);
        }
        return redirect()->route('peplinks.index');
    }

    public function destroy(Peplink $peplink)
    {
        $peplink->delete();
        return redirect()->route('peplinks.index');
    }
}


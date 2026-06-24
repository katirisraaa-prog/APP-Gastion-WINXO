<?php

namespace App\Http\Controllers;

use App\Models\Tpe;
use App\Models\Station;
use Illuminate\Http\Request;
use Inertia\Inertia;

class TpeController extends Controller
{
    public function index(Request $request)
    {
        $search  = $request->query('search', '');
        $type    = $request->query('type', 'all');
        $sortBy  = $request->query('sort_by', '');
        $sortDir = $request->query('sort_dir', 'asc');

        $totalTpes    = Tpe::count();
        $totalAndroid = Tpe::where('type_TPE', 'Android')->count();
        $totalVeriphone = Tpe::where('type_TPE', 'Veriphone')->count();

        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();

        $query = Tpe::with('stations');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('num_serie', 'like', "%{$search}%")
                  ->orWhere('type_TPE', 'like', "%{$search}%")
                  ->orWhereHas('stations', function ($sq) use ($search) {
                      $sq->where('nom_station', 'like', "%{$search}%")
                         ->orWhere('code_sap', 'like', "%{$search}%");
                  });
            });
        }

        if ($type !== 'all') {
            $query->where('type_TPE', $type);
        }

        $allowedSorts = ['num_serie', 'type_TPE'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'desc' ? 'desc' : 'asc');
        }

        $tpes = $query->paginate(45)->withQueryString();

        return Inertia::render('Tpes/Index', [
            'tpes'    => $tpes,
            'filters' => [
                'search'   => $search,
                'type'     => $type,
                'sort_by'  => $sortBy,
                'sort_dir' => $sortDir,
            ],
            'stats' => [
                'totalTpes'     => $totalTpes,
                'totalAndroid'  => $totalAndroid,
                'totalVeriphone' => $totalVeriphone,
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
            'chartData' => [
                'Android'  => $totalAndroid,
                'Veriphone' => $totalVeriphone,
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
        return Inertia::render('Tpes/Create', [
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
            'num_serie'  => 'required|string|unique:tpe,num_serie',
            'type_TPE'   => 'required|string',
        ]);

        $tpe = Tpe::create([
            'num_serie' => $validated['num_serie'],
            'type_TPE'  => $validated['type_TPE'],
        ]);
        if (!empty($validated['id_station'])) {
            $tpe->stations()->attach($validated['id_station']);
        }
        return redirect()->route('tpes.index');
    }

    public function edit(Tpe $tpe)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        return Inertia::render('Tpes/Edit', [
            'tpe' => $tpe,
            'stations' => $stations,
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
        ]);
    }

    public function update(Request $request, Tpe $tpe)
    {
        $validated = $request->validate([
            'id_station' => 'nullable|exists:stations,numero',
            'num_serie'  => 'required|string|unique:tpe,num_serie,' . $tpe->ID . ',ID',
            'type_TPE'   => 'required|string',
        ]);

        $tpe->update([
            'num_serie' => $validated['num_serie'],
            'type_TPE'  => $validated['type_TPE'],
        ]);
        if (!empty($validated['id_station'])) {
            $tpe->stations()->sync([$validated['id_station']]);
        }
        return redirect()->route('tpes.index');
    }

    public function destroy(Tpe $tpe)
    {
        $tpe->delete();
        return redirect()->route('tpes.index');
    }
}

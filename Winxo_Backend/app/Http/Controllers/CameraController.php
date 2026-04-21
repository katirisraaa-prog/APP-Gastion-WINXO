<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class CameraController extends Controller
{
    public function index(Request $request)
    {
        $search  = $request->query('search', '');
        $sortBy  = $request->query('sort_by', '');
        $sortDir = $request->query('sort_dir', 'asc');

        $totalSocles = Camera::count();

        $query = Camera::with('stations');

        if ($search) {
            $query->where(function ($q) use ($search) {
                $q->where('camera_serie', 'like', "%{$search}%")
                  ->orWhereHas('stations', function ($sq) use ($search) {
                      $sq->where('nom_station', 'like', "%{$search}%")
                         ->orWhere('code_sap', 'like', "%{$search}%");
                  });
            });
        }

        $allowedSorts = ['camera_serie'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'desc' ? 'desc' : 'asc');
        }

        $cameras = $query->paginate(45)->withQueryString();

        return Inertia::render('Cameras/Index', [
            'cameras'  => $cameras,
            'filters' => [
                'search'   => $search,
                'sort_by'  => $sortBy,
                'sort_dir' => $sortDir,
            ],
            'stats' => [
                'totalSocles' => $totalSocles,
            ],
        ]);
    }

    public function create()
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();

        return Inertia::render('Cameras/Create', [
            'stations' => $stations
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'id_station'  => 'nullable|exists:stations,numero',
            'camera_serie' => 'required|string|unique:cameras,camera_serie',
        ]);

        $camera = Camera::create(['camera_serie' => $validated['camera_serie']]);
        if (!empty($validated['id_station'])) {
            $camera->stations()->attach($validated['id_station']);
        }
        return redirect()->route('cameras.index');
    }

    public function edit(Camera $camera)
    {
        $stations = Station::select('numero', 'code_sap', 'nom_station')
            ->where('FLAG', true)
            ->orderBy('code_sap')
            ->get();

        return Inertia::render('Cameras/Edit', [
            'camera'    => $camera,
            'stations' => $stations
        ]);
    }

    public function update(Request $request, Camera $camera)
    {
        $validated = $request->validate([
            'id_station'  => 'nullable|exists:stations,numero',
            'camera_serie' => 'required|string|unique:cameras,camera_serie,' . $camera->id . ',id',
        ]);

        $camera->update(['camera_serie' => $validated['camera_serie']]);
        if (!empty($validated['id_station'])) {
            $camera->stations()->sync([$validated['id_station']]);
        }
        return redirect()->route('cameras.index');
    }

    public function destroy(Camera $camera)
    {
        $camera->delete();
        return redirect()->route('cameras.index');
    }

}

<?php

namespace App\Http\Controllers;

use App\Exports\StationsExport;
use App\Models\Station;
use Inertia\Inertia;
use Illuminate\Http\Request;
use PhpOffice\PhpWord\PhpWord;
use PhpOffice\PhpWord\SimpleType\TblWidth;

class StationController extends Controller
{
    /**
     * Display a listing of all stations.
     */
    public function index(Request $request)
    {
        $search = $request->query('search', '');
        $status = $request->query('status', 'all');
        $type = $request->query('type', 'all');
        $sortBy = $request->query('sort_by', '');
        $sortDir = $request->query('sort_dir', 'asc');
        $tpeMin = $request->query('tpe_min', '');
        $veriphoneMin = $request->query('veriphone_min', '');
        $sntlFilter = $request->query('sntl_filter', 'all');

        // Global stats across all stations (unfiltered but active only)
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalTPE = Station::where('FLAG', true)->sum('nombre_de_tpe_installes');

        // Get distinct station types for filter dropdown
        $stationTypes = Station::select('type_station')
            ->distinct()
            ->where('FLAG', true)
            ->whereNotNull('type_station')
            ->where('type_station', '!=', '')
            ->orderBy('type_station')
            ->pluck('type_station');

        // Build the query for filtering and pagination
        $query = Station::where('FLAG', true);

        if ($search) {
            $query->where(function (\Illuminate\Database\Eloquent\Builder $q) use ($search) {
                $q->where('nom_station', 'like', "%{$search}%")
                    ->orWhere('code_sap', 'like', "%{$search}%");
            });
        }

        if ($status === 'active') {
            $query->where('statut_de_la_station', 'Opérationnelle');
        }
        elseif ($status === 'inactive') {
            $query->where('statut_de_la_station', '!=', 'Opérationnelle');
        }

        if ($type !== 'all' && $type) {
            $query->where('type_station', $type);
        }

        if ($tpeMin !== '' && is_numeric($tpeMin)) {
            $query->whereRaw('(COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)) >= ?', [(int)$tpeMin]);
        }

        if ($veriphoneMin !== '' && is_numeric($veriphoneMin)) {
            $query->where('nombre_de_tpe_veriphone', '>=', (int)$veriphoneMin);
        }

        if ($sntlFilter === 'oui') {
            $query->where('SNTL', true);
        }
        elseif ($sntlFilter === 'non') {
            $query->where(function ($q) {
                $q->where('SNTL', false)->orWhereNull('SNTL');
            });
        }

        // Sorting
        $allowedSorts = ['code_sap', 'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'SNTL'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'desc' ? 'desc' : 'asc');
        }
        // Special sort for tpe_total (computed)
        if ($sortBy === 'tpe_total') {
            $query->orderByRaw('(COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)) ' . ($sortDir === 'desc' ? 'DESC' : 'ASC'));
        }

        $stations = $query->paginate(45)->withQueryString();

        // All stations for chart aggregation (filtered but not paginated)
        $chartQuery = Station::where('FLAG', true);

        if ($search) {
            $chartQuery->where(function (\Illuminate\Database\Eloquent\Builder $q) use ($search) {
                $q->where('nom_station', 'like', "%{$search}%")
                    ->orWhere('code_sap', 'like', "%{$search}%");
            });
        }

        if ($status === 'active') {
            $chartQuery->where('statut_de_la_station', 'Opérationnelle');
        }
        elseif ($status === 'inactive') {
            $chartQuery->where('statut_de_la_station', '!=', 'Opérationnelle');
        }

        if ($type !== 'all' && $type) {
            $chartQuery->where('type_station', $type);
        }

        if ($tpeMin !== '' && is_numeric($tpeMin)) {
            $chartQuery->whereRaw('(COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)) >= ?', [(int)$tpeMin]);
        }

        if ($veriphoneMin !== '' && is_numeric($veriphoneMin)) {
            $chartQuery->where('nombre_de_tpe_veriphone', '>=', (int)$veriphoneMin);
        }

        if ($sntlFilter === 'oui') {
            $chartQuery->where('SNTL', true);
        }
        elseif ($sntlFilter === 'non') {
            $chartQuery->where(function ($q) {
                $q->where('SNTL', false)->orWhereNull('SNTL');
            });
        }

        $chartData = [
            'totalAndroid' => (int)$chartQuery->sum('nombre_de_tpe_android'),
            'totalVeriphone' => (int)(clone $chartQuery)->sum('nombre_de_tpe_veriphone'),
            'byType' => $stationTypes->map(function ($t) use ($chartQuery) {
            $q = (clone $chartQuery)->where('type_station', $t);
            return [
            'type' => $t,
            'count' => $q->count(),
            'active' => (clone $q)->where('statut_de_la_station', 'Opérationnelle')->count(),
            ];
        })->values(),
        ];

        return Inertia::render('Stations/Index', [
            'stations' => $stations,
            'filters' => [
                'search' => $search,
                'status' => $status,
                'type' => $type,
                'sort_by' => $sortBy,
                'sort_dir' => $sortDir,
                'tpe_min' => $tpeMin,
                'veriphone_min' => $veriphoneMin,
                'sntl_filter' => $sntlFilter,
            ],
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalTPE' => (int)$totalTPE,
            ],
            'stationTypes' => $stationTypes,
            'chartData' => $chartData,
        ]);
    }

    /**
     * Display a single station (read-only details).
     */
    public function show(Station $station)
    {
        $station->load(['tpes', 'fusions', 'sims', 'onduleurs']);

        return Inertia::render('Stations/Show', [
            'station' => $station
        ]);
    }

    /**
     * Show edit form for a station.
     */
    public function edit(Station $station)
    {
        $station->load(['tpes', 'fusions']);
        return Inertia::render('Stations/Edit', [
            'station' => $station
        ]);
    }

    /**
     * Show the form for creating a new station.
     */
    public function create()
    {
        return Inertia::render('Stations/Create');
    }

    /**
     * Store a newly created station.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code_sap' => 'required|string|max:50',
            'nom_station' => 'required|string|max:255',
            'type_station' => 'nullable|string|max:50',
            'statut_de_la_station' => 'nullable|string|max:50',
            'fusion_installe' => 'nullable|string|max:10',
            'num_serie_fusion' => 'required_if:fusion_installe,Oui|nullable|string|max:100',
            'version' => 'required_if:fusion_installe,Oui|nullable|string|max:100',
            'telejaugeage_installe' => 'nullable|string|max:10',
            'fidelite' => 'nullable|string|max:10',
            'nombre_de_tpe_android' => 'nullable|integer',
            'nombre_de_tpe_veriphone' => 'nullable|integer',
            'SNTL' => 'nullable|boolean',
            'tpe_android_serials' => 'nullable|array',
            'tpe_android_serials.*' => 'nullable|string',
            'tpe_veriphone_serials' => 'nullable|array',
            'tpe_veriphone_serials.*' => 'nullable|string',
            'onduleur_installe' => 'nullable|string|max:10',
            'onduleur_num_serie' => 'required_if:onduleur_installe,Oui|nullable|string|max:100',
            'sims' => 'nullable|array',
            'sims.*.operator' => 'required_with:sims|string',
            'sims.*.num_appel' => 'required_with:sims|string',
            'sims.*.sim_serie' => 'required_with:sims|string',
        ]);

        $station = Station::create($request->only([
            'code_sap', 'nom_station', 'type_station', 'statut_de_la_station', 
            'fusion_installe', 'telejaugeage_installe', 'fidelite', 
            'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'SNTL'
        ]));

        if ($request->fusion_installe === 'Oui') {
            $fusion = \App\Models\Fusion::create([
                'num_serie_fusion' => $request->num_serie_fusion,
                'version' => $request->version,
            ]);
            $station->fusions()->attach($fusion->ID_fusion);
        }

        if ($request->has('tpe_android_serials') && is_array($request->tpe_android_serials)) {
            foreach ($request->tpe_android_serials as $serial) {
                if (!empty($serial)) {
                    $tpe = \App\Models\Tpe::create([
                        'num_serie' => $serial,
                        'type_TPE' => 'Android',
                    ]);
                    $station->tpes()->attach($tpe->ID);
                }
            }
        }
        
        if ($request->has('tpe_veriphone_serials') && is_array($request->tpe_veriphone_serials)) {
            foreach ($request->tpe_veriphone_serials as $serial) {
                if (!empty($serial)) {
                    $tpe = \App\Models\Tpe::create([
                        'num_serie' => $serial,
                        'type_TPE' => 'Veriphone',
                    ]);
                    $station->tpes()->attach($tpe->ID);
                }
            }
        }

        if ($request->onduleur_installe === 'Oui' && !empty($request->onduleur_num_serie)) {
            $onduleur = \App\Models\Onduleur::create([
                'num_serie' => $request->onduleur_num_serie,
            ]);
            $station->onduleurs()->attach($onduleur->id_onduleur);
        }

        if ($request->has('sims') && is_array($request->sims)) {
            foreach ($request->sims as $simData) {
                if (!empty($simData['num_appel']) && !empty($simData['sim_serie']) && !empty($simData['operator'])) {
                    $sim = \App\Models\Sim::create([
                        'num_appel' => $simData['num_appel'],
                        'sim_serie' => $simData['sim_serie'],
                        'operator' => $simData['operator'],
                    ]);
                    $station->sims()->attach($sim->num_appel);
                }
            }
        }

        return redirect()->route('stations.index');
    }

    /**
     * Update an existing station.
     */
    public function update(Request $request, Station $station)
    {
        $validated = $request->validate([
            'code_sap' => 'required|string|max:50',
            'nom_station' => 'required|string|max:255',
            'type_station' => 'nullable|string|max:50',
            'statut_de_la_station' => 'nullable|string|max:50',
            'fusion_installe' => 'nullable|string|max:10',
            'num_serie_fusion' => 'required_if:fusion_installe,Oui|nullable|string|max:100',
            'version' => 'required_if:fusion_installe,Oui|nullable|string|max:100',
            'telejaugeage_installe' => 'nullable|string|max:10',
            'fidelite' => 'nullable|string|max:10',
            'nombre_de_tpe_android' => 'nullable|integer',
            'nombre_de_tpe_veriphone' => 'nullable|integer',
            'SNTL' => 'nullable|boolean',
            'tpe_android_serials' => 'nullable|array',
            'tpe_android_serials.*' => 'nullable|string',
            'tpe_veriphone_serials' => 'nullable|array',
            'tpe_veriphone_serials.*' => 'nullable|string',
            'onduleur_installe' => 'nullable|string|max:10',
            'onduleur_num_serie' => 'required_if:onduleur_installe,Oui|nullable|string|max:100',
            'sims' => 'nullable|array',
            'sims.*.operator' => 'required_with:sims|string',
            'sims.*.num_appel' => 'required_with:sims|string',
            'sims.*.sim_serie' => 'required_with:sims|string',
        ]);

        $station->update($request->only([
            'code_sap', 'nom_station', 'type_station', 'statut_de_la_station', 
            'fusion_installe', 'telejaugeage_installe', 'fidelite', 
            'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'SNTL'
        ]));

        // Detach all current TPEs from this station
        $station->tpes()->detach();

        // Handle fusion
        if ($request->fusion_installe === 'Oui') {
            // Detach old fusions first
            $station->fusions()->detach();
            // Create new fusion record and attach
            $fusion = \App\Models\Fusion::create([
                'num_serie_fusion' => $request->num_serie_fusion,
                'version' => $request->version,
            ]);
            $station->fusions()->attach($fusion->ID_fusion);
        } else {
            $station->fusions()->detach();
        }

        // Create new TPE records and attach to station
        if ($request->has('tpe_android_serials') && is_array($request->tpe_android_serials)) {
            foreach ($request->tpe_android_serials as $serial) {
                if (!empty($serial)) {
                    $tpe = \App\Models\Tpe::create([
                        'num_serie' => $serial,
                        'type_TPE' => 'Android',
                    ]);
                    $station->tpes()->attach($tpe->ID);
                }
            }
        }
        
        if ($request->has('tpe_veriphone_serials') && is_array($request->tpe_veriphone_serials)) {
            foreach ($request->tpe_veriphone_serials as $serial) {
                if (!empty($serial)) {
                    $tpe = \App\Models\Tpe::create([
                        'num_serie' => $serial,
                        'type_TPE' => 'Veriphone',
                    ]);
                    $station->tpes()->attach($tpe->ID);
                }
            }
        }

        // Handle Onduleur
        if ($request->onduleur_installe === 'Oui' && !empty($request->onduleur_num_serie)) {
            $station->onduleurs()->detach();
            $onduleur = \App\Models\Onduleur::create([
                'num_serie' => $request->onduleur_num_serie,
            ]);
            $station->onduleurs()->attach($onduleur->id_onduleur);
        } else {
            $station->onduleurs()->detach();
        }

        // Handle Sims
        $station->sims()->detach();
        if ($request->has('sims') && is_array($request->sims)) {
            foreach ($request->sims as $simData) {
                if (!empty($simData['num_appel']) && !empty($simData['sim_serie']) && !empty($simData['operator'])) {
                    $sim = \App\Models\Sim::create([
                        'num_appel' => $simData['num_appel'],
                        'sim_serie' => $simData['sim_serie'],
                        'operator' => $simData['operator'],
                    ]);
                    $station->sims()->attach($sim->num_appel);
                }
            }
        }

        return redirect()->back();
    }

    /**
     * Delete a station.
     */
    public function destroy(Station $station)
    {
        $station->update(['FLAG' => false]);

        return redirect()->route('stations.index');
    }

    /**
     * Export a single station to Word 
     */
    public function exportWord(Station $station)
    {
        $phpWord = new PhpWord();
        $phpWord->setDefaultFontName('Calibri');
        $phpWord->setDefaultFontSize(11);

        $section = $phpWord->addSection();

        // Title
        $section->addText(
            'Fiche Station — ' . $station->nom_station,
        ['bold' => true, 'size' => 16, 'color' => '0A1E3D']
        );
        $section->addTextBreak(1);

        // Table
        $tableStyle = [
            'borderSize' => 4,
            'borderColor' => 'CCCCCC',
            'cellMargin' => 80,
        ];
        $phpWord->addTableStyle('StationTable', $tableStyle);
        $table = $section->addTable('StationTable');

        $headerFont = ['bold' => true, 'color' => 'FFFFFF', 'size' => 10];
        $headerBg = ['bgColor' => '0A1E3D'];
        $valueFont = ['size' => 10, 'color' => '1a2138'];

        $tpeTotal = ($station->nombre_de_tpe_android ?? 0) + ($station->nombre_de_tpe_veriphone ?? 0);

        $rows = [
            ['Code SAP', $station->code_sap],
            ['Nom Station', $station->nom_station],
            ['Type Station', $station->type_station ?? '—'],
            ['Statut', $station->statut_de_la_station === 'Opérationnelle' ? 'Opérationnelle' : 'Inactive'],
            ['Fusion Installé', $station->fusion_installe === 'Oui' ? 'Oui' : 'Non'],
            ['Téléjaugeage Installé', $station->telejaugeage_installe === 'Oui' ? 'Oui' : 'Non'],
            ['Fidélité', $station->fidelite ?? '—'],
            ['Nombre TPE Total', (string)$tpeTotal],
            ['Nombre TPE Android', (string)($station->nombre_de_tpe_android ?? 0)],
            ['Nombre TPE Veriphone', (string)($station->nombre_de_tpe_veriphone ?? 0)],
            ['SNTL', $station->SNTL ? 'Oui' : 'Non'],
        ];

        // Header row
        $table->addRow(400);
        $table->addCell(3500, $headerBg)->addText('Attribut', $headerFont);
        $table->addCell(6000, $headerBg)->addText('Valeur', $headerFont);

        foreach ($rows as $i => $row) {
            $bgColor = $i % 2 === 0 ? 'F8F9FC' : 'FFFFFF';
            $table->addRow();
            $table->addCell(3500, ['bgColor' => $bgColor])->addText($row[0], ['bold' => true, 'size' => 10, 'color' => '5a6478']);
            $table->addCell(6000, ['bgColor' => $bgColor])->addText($row[1], $valueFont);
        }

        $section->addTextBreak(2);
        $section->addText(
            'Généré le ' . now()->format('d/m/Y à H:i'),
        ['italic' => true, 'size' => 8, 'color' => '9ca3b4']
        );

        $fileName = 'station_' . $station->code_sap . '.docx';
        $path = storage_path('app/' . $fileName);

        $objWriter = \PhpOffice\PhpWord\IOFactory::createWriter($phpWord, 'Word2007');
        $objWriter->save($path);

        return response()->download($path)->deleteFileAfterSend(true);
    }

    /**
     * Export filtered stations to Excel 
     */
    public function exportExcel(Request $request)
    {
        $filters = [
            'search' => $request->query('search', ''),
            'status' => $request->query('status', 'all'),
            'type' => $request->query('type', 'all'),
            'sort_by' => $request->query('sort_by', ''),
            'sort_dir' => $request->query('sort_dir', 'asc'),
            'tpe_min' => $request->query('tpe_min', ''),
            'veriphone_min' => $request->query('veriphone_min', ''),
            'sntl_filter' => $request->query('sntl_filter', 'all'),
            'columns' => $request->query('columns', ''),
        ];

        return (new StationsExport($filters))->download('Stations.xlsx');
    }
}

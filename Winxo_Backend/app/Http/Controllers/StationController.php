<?php

namespace App\Http\Controllers;

use App\Exports\StationsExport;
use App\Models\FibreOptique;
use App\Models\Fusion;
use App\Models\Onduleur;
use App\Models\Peplink;
use App\Models\Sim;
use App\Models\Socle;
use App\Models\Station;
use App\Models\Camera;
use App\Models\Tpe;
use Inertia\Inertia;
use Illuminate\Validation\Rule;
use Illuminate\Http\Request;
use PhpOffice\PhpWord\PhpWord;
use PhpOffice\PhpSpreadsheet\Writer\Xlsx;
use PhpOffice\PhpWord\SimpleType\Jc;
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
        $operateurFilter = $request->query('operateur_filter', 'all');
        $search2    = $request->query('search2', '');
        $operator2  = $request->query('operator2', 'all');
        $sortBy2   = $request->query('sort_by2', '');
        $sortDir2   = $request->query('sort_dir2', 'asc');

        // Global stats across all stations (unfiltered but active only)
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        $totalTPE = Station::where('FLAG', true)->sum('nombre_de_tpe_installes');
        $totalIAM     = Sim::where('operator', 'IAM')->count();
        $totalOrange  = Sim::where('operator', 'ORANGE')->count();
        $totalInwi    = Sim::where('operator', 'INWI')->count();

        // Get distinct station types for filter dropdown
        $stationTypes = Station::select('type_station')
            ->distinct()
            ->where('FLAG', true)
            ->whereNotNull('type_station')
            ->where('type_station', '!=', '')
            ->orderBy('type_station')
            ->pluck('type_station');

        // Get distinct SIM operators for filter dropdown
        $operators = Sim::select('operator')
            ->distinct()
            ->whereNotNull('operator')
            ->where('operator', '!=', '')
            ->orderBy('operator')
            ->pluck('operator');

        // Build the query for filtering and pagination
        $query = Station::where('FLAG', true)->with(['fusions', 'sims', 'peplinks', 'fibreOptiques', 'onduleurs', 'cameras']);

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

        if ($operateurFilter !== 'all' && $operateurFilter) {
            $query->whereHas('sims', function ($q) use ($operateurFilter) {
                $q->where('operator', $operateurFilter);
            });
        }

        // Sorting
        $allowedSorts = ['code_sap', 'nom_station', 'type_station', 'statut_de_la_station', 'fusion_installe', 'telejaugeage_installe', 'fidelite', 'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'SNTL'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'desc' ? 'desc' : 'asc');
        }
        // Special sort for tpe_total (computed)
        if ($sortBy === 'tpe_total') {
            $query->orderByRaw('(COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)) ' . ($sortDir === 'desc' ? 'DESC' : 'ASC'));
        }

        $stations = $query->paginate(20)->withQueryString();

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

        if ($operateurFilter !== 'all' && $operateurFilter) {
            $chartQuery->whereHas('sims', function ($q) use ($operateurFilter) {
                $q->where('operator', $operateurFilter);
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
        
        $chartData2 = [
            'IAM'    => $totalIAM,
            'ORANGE' => $totalOrange,
            'INWI'   => $totalInwi,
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
                'operateur_filter' => $operateurFilter,
                'search2'   => $search2,
                'operator2' => $operator2,
                'sort_by2'  => $sortBy2,
                'sort_dir2' => $sortDir2,
            ],
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
                'totalTPE' => (int)$totalTPE,
                'totalIAM'    => $totalIAM,
                'totalOrange' => $totalOrange,
                'totalInwi'   => $totalInwi,
            ],
            'stationTypes' => $stationTypes,
            'operators' => $operators,
            'chartData' => $chartData,
            'chartData2' => $chartData2,
        ]);
    }
    public function detail(Request $request)
    {
        $search = $request->query('search', '');
        $status = $request->query('status', 'all');
        $type = $request->query('type', 'all');
        $sortBy = $request->query('sort_by', '');
        $sortDir = $request->query('sort_dir', 'asc');
        $tpeMin = $request->query('tpe_min', '');
        $veriphoneMin = $request->query('veriphone_min', '');
        $sntlFilter = $request->query('sntl_filter', 'all');
        $operateurFilter = $request->query('operateur_filter', 'all');

        // Global stats across all stations (unfiltered but active only)
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        $totalTPE = Station::where('FLAG', true)->sum('nombre_de_tpe_installes');

        // Get distinct station types for filter dropdown
        $stationTypes = Station::select('type_station')
            ->distinct()
            ->where('FLAG', true)
            ->whereNotNull('type_station')
            ->where('type_station', '!=', '')
            ->orderBy('type_station')
            ->pluck('type_station');

        // Get distinct SIM operators for filter dropdown
        $operators = Sim::select('operator')
            ->distinct()
            ->whereNotNull('operator')
            ->where('operator', '!=', '')
            ->orderBy('operator')
            ->pluck('operator');

        // Build the query for filtering and pagination
        $query = Station::where('FLAG', true)->with(['fusions', 'sims', 'peplinks', 'fibreOptiques', 'onduleurs', 'socles' , 'cameras']);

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

        if ($operateurFilter !== 'all' && $operateurFilter) {
            $query->whereHas('sims', function ($q) use ($operateurFilter) {
                $q->where('operator', $operateurFilter);
            });
        }

        // Sorting
        $allowedSorts = ['code_sap', 'nom_station', 'type_station', 'statut_de_la_station', 'fusion_installe', 'telejaugeage_installe', 'fidelite', 'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'SNTL'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'desc' ? 'desc' : 'asc');
        }
        // Special sort for tpe_total (computed)
        if ($sortBy === 'tpe_total') {
            $query->orderByRaw('(COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)) ' . ($sortDir === 'desc' ? 'DESC' : 'ASC'));
        }

        $stations = $query->paginate(20)->withQueryString();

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

        if ($operateurFilter !== 'all' && $operateurFilter) {
            $chartQuery->whereHas('sims', function ($q) use ($operateurFilter) {
                $q->where('operator', $operateurFilter);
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

        return Inertia::render('Stations/Detail', [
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
                'operateur_filter' => $operateurFilter,
            ],
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
                'totalTPE' => (int)$totalTPE,
            ],
            'stationTypes' => $stationTypes,
            'operators' => $operators,
            'chartData' => $chartData,
        ]);
    }

    /**
     * Display a single station (read-only details).
     */
    public function show(Station $station)
    {
        $station->load(['tpes', 'fusions', 'sims', 'onduleurs', 'socles', 'peplinks', 'fibreOptiques' , 'cameras']);
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        return Inertia::render('Stations/Show', [
            'station' => $station,
            'stats' =>[
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
        ]);
    }

    /**
     * Show edit form for a station.
     */
    public function edit(Station $station)
    {
        $station->load(['tpes', 'fusions', 'socles', 'onduleurs', 'sims', 'peplinks', 'fibreOptiques', 'cameras']);
        $linkedSocleIds = $station->socles->pluck('id')->toArray();
        $linkedCameraIds = $station->cameras->pluck('id')->toArray();
        $unlinked_socles = Socle::whereNotIn('id', $linkedSocleIds)->get();
        $unlinked_cameras = Camera::whereNotIn('id', $linkedCameraIds)->get();
        $unlinked_tpes = Tpe::doesntHave('stations')->get();
        $unlinked_fusions = Fusion::doesntHave('stations')->get();
        $unlinked_onduleurs = Onduleur::doesntHave('stations')->get();
        $unlinked_sims = Sim::doesntHave('stations')->get();
        $unlinked_peplinks = Peplink::doesntHave('stations')->get();
        $unlinked_fibre_optiques = FibreOptique::doesntHave('stations')->get();
        // $unlinked_cameras = Camera::doesntHave('stations')->get();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        return Inertia::render('Stations/Edit', [
            'station' => $station,
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
            'unlinked_socles' => $unlinked_socles,
            'unlinked_tpes' => $unlinked_tpes,
            'unlinked_fusions' => $unlinked_fusions,
            'unlinked_onduleurs' => $unlinked_onduleurs,
            'unlinked_sims' => $unlinked_sims,
            'unlinked_peplinks' => $unlinked_peplinks,
            'unlinked_fibre_optiques' => $unlinked_fibre_optiques,
            'unlinked_cameras' => $unlinked_cameras,
        ]);
    }

    /**
     * Show the form for creating a new station.
     */
    public function create()
    {
        $all_socles = Socle::all();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        return Inertia::render('Stations/Create', [
            'all_socles' => $all_socles,
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
        ]);
    }

    /**
     * Store a newly created station.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code_sap' => [
                'required', 'string', 'max:50',
                Rule::unique('stations', 'code_sap')->where('FLAG', true),
            ],
            'nom_station' => 'required|string|max:255',
            'adresse_ip' => 'nullable|ip',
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
            'sntl_code' => 'nullable|string|size:7|required_if:SNTL,true',
            'tpe_android_serials' => 'nullable|array',
            'tpe_android_serials.*' => 'nullable|string',
            'tpe_veriphone_serials' => 'nullable|array',
            'tpe_veriphone_serials.*' => 'nullable|string',
            'onduleur_installe' => 'nullable|string|max:10',
            'onduleur_num_serie' => 'required_if:onduleur_installe,Oui|nullable|string|max:100',
            'socles_series' => 'nullable|array',
            'socles_series.*' => 'nullable|string',
            'sims' => 'nullable|array',
            'sims.*.operator' => 'required_with:sims|string',
            'sims.*.num_appel' => 'required_with:sims|string',
            'sims.*.sim_serie' => 'required_with:sims|string',
            'peplink_num_serie'   => 'nullable|string|max:100',
            'peplink_installe'    => 'nullable|string|max:10',
            'peplink_point_acces'  => 'nullable|string|max:100',
            'fibre_num_serie'     => 'nullable|string|max:100',
            'fibre_installe'      => 'nullable|string|max:10',
            'fibre_operator'       => 'nullable|in:IAM,ORANGE,INWI',
            'camera_serie'    => 'nullable|string|max:100',
            'camera_installe'     => 'nullable|string|max:10',
        ]);


        $station = Station::create($request->only([
            'code_sap', 'nom_station', 'type_station', 'statut_de_la_station', 
            'fusion_installe', 'telejaugeage_installe', 'fidelite', 
            'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'SNTL' , 'camera_installe' , 'peplink_installe', 'fibre_installe', 'onduleur_installe', 'adresse_ip'
        ]));
        $station->sntl_code = $request->SNTL ? $request->sntl_code : null;
        $station->save();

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
                    $tpe = \App\Models\Tpe::firstOrCreate(
                        ['num_serie' => $serial],
                        ['type_TPE' => 'Android']
                    );
                    $station->tpes()->syncWithoutDetaching([$tpe->ID]);
                }
            }
        }
        
        if ($request->has('tpe_veriphone_serials') && is_array($request->tpe_veriphone_serials)) {
            foreach ($request->tpe_veriphone_serials as $serial) {
                if (!empty($serial)) {
                    $tpe = \App\Models\Tpe::firstOrCreate(
                        ['num_serie' => $serial],
                        ['type_TPE' => 'Veriphone']
                    );
                    $station->tpes()->syncWithoutDetaching([$tpe->ID]);
                }
            }
        }

        if ($request->onduleur_installe === 'Oui' && !empty($request->onduleur_num_serie)) {
            $onduleur = \App\Models\Onduleur::firstOrCreate(
                ['num_serie' => $request->onduleur_num_serie]
            );
            $station->onduleurs()->syncWithoutDetaching([$onduleur->id_onduleur]);
        }


        // Handle Peplink
        if ($request->peplink_installe === 'Oui' && !empty($request->peplink_num_serie)) {
            $peplink = \App\Models\Peplink::firstOrCreate(
                ['num_serie' => $request->peplink_num_serie],
                ['point_acces' => $request->peplink_point_acces ?? null]
            );
            // Met à jour le point d'accès même si le peplink existait déjà
            if (!empty($request->peplink_point_acces)) {
                $peplink->update(['point_acces' => $request->peplink_point_acces]);
            }
            $station->peplinks()->syncWithoutDetaching([$peplink->id_peplink]);
        }

        // Handle Fibre Optique
        if ($request->fibre_installe === 'Oui' && !empty($request->fibre_num_serie)) {
            $fibre = \App\Models\FibreOptique::firstOrCreate(
                ['num_serie' => $request->fibre_num_serie],
                ['operator' => $request->fibre_operator ?? null]
            );
            // Met à jour l'opérateur même si la fibre existait déjà
            if (!empty($request->fibre_operator)) {
                $fibre->update(['operator' => $request->fibre_operator]);
            }
            $station->fibreOptiques()->syncWithoutDetaching([$fibre->id_fibre_optique]);
        }

        // Handle Caméra
        if ($request->camera_installe === 'Oui' && !empty($request->camera_serie)) {
            $camera = \App\Models\Camera::firstOrCreate(
                ['camera_serie' => $request->camera_serie]  // ← camera_serie pas camera_num_serie
            );
            $station->cameras()->syncWithoutDetaching([$camera->id]);
        }

        if ($request->has('sims') && is_array($request->sims)) {
            foreach ($request->sims as $simData) {
                if (!empty($simData['sim_serie']) && !empty($simData['operator'])) {
                    $sim = \App\Models\Sim::firstOrCreate(
                        ['sim_serie' => $simData['sim_serie']],
                        [
                            'num_appel' => !empty($simData['num_appel']) ? $simData['num_appel'] : null,
                            'operator'  => $simData['operator']
                        ]
                    );
                    // ✅ Utiliser num_appel (la vraie clé primaire) au lieu de $sim->id
                    $station->sims()->syncWithoutDetaching([$sim->num_appel]);
                }
            }
        }


        // Handle Socle
        if ($request->has('socles_series') && is_array($request->socles_series)) {
            foreach ($request->socles_series as $serie) {
                if (!empty($serie)) {
                    $socle = Socle::firstOrCreate(['socle_serie' => $serie]);
                    $station->socles()->attach($socle->id);
                }
            }
        }

        return redirect()->route('stations.detail', ['station' => $station->numero])->with('new_station_id', $station->numero);
    }

    /**
     * Update an existing station.
     */
    public function update(Request $request, Station $station)
    {
        $validated = $request->validate([
            'code_sap' => [
                'required', 'string', 'max:50',
                Rule::unique('stations', 'code_sap')->where('FLAG', true)->ignore($station->numero, 'numero'),
            ],
            'nom_station' => 'required|string|max:255',
            'adresse_ip' => 'nullable|ip',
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
            'sntl_code' => 'nullable|string|size:7|required_if:SNTL,true',
            'tpe_android_serials' => 'nullable|array',
            'tpe_android_serials.*' => 'nullable|string',
            'tpe_veriphone_serials' => 'nullable|array',
            'tpe_veriphone_serials.*' => 'nullable|string',
            'onduleur_installe' => 'nullable|string|max:10',
            'onduleur_num_serie' => 'required_if:onduleur_installe,Oui|nullable|string|max:100',
            'socles_series' => 'nullable|array',
            'socles_series.*' => 'nullable|string',
            'socles_existing_ids' => 'nullable|array',
            'socles_existing_ids.*' => 'nullable|integer',
            'tpes_existing_ids' => 'nullable|array',
            'tpes_existing_ids.*' => 'nullable|integer',
            'fusions_existing_ids' => 'nullable|array',
            'fusions_existing_ids.*' => 'nullable|integer',
            'onduleurs_existing_ids' => 'nullable|array',
            'onduleurs_existing_ids.*' => 'nullable|integer',
            'sims_existing_ids' => 'nullable|array',
            'sims_existing_ids.*' => 'nullable|string',
            'sims' => 'nullable|array',
            'sims.*.operator' => 'required_with:sims|string',
            'sims.*.num_appel' => 'required_with:sims|string',
            'sims.*.sim_serie' => 'required_with:sims|string',
            'tpes_to_delete' => 'nullable|array',
            'tpes_to_delete.*' => 'nullable|integer',
            'peplinks_new_serials' => 'nullable|array',
            'peplinks_new_serials.*' => 'nullable|string',
            'peplinks_point_acces' => 'nullable|array',
            'peplinks_point_acces.*' => 'nullable|string',
            'peplinks_existing_ids' => 'nullable|array',
            'peplinks_existing_ids.*' => 'nullable|integer',
            'peplinks_to_delete' => 'nullable|array',
            'peplinks_to_delete.*' => 'nullable|integer',
            'fibre_optiques_new_serials' => 'nullable|array',
            'fibre_optiques_new_serials.*' => 'nullable|string',
            'fibre_optiques_operators' => 'nullable|array',
            'fibre_optiques_operators.*' => 'nullable|in:IAM,ORANGE,INWI',
            'fibre_optiques_existing_ids' => 'nullable|array',
            'fibre_optiques_existing_ids.*' => 'nullable|integer',
            'fibre_optiques_to_delete' => 'nullable|array',
            'fibre_optiques_to_delete.*' => 'nullable|integer',
            'fusions_to_delete' => 'nullable|array',
            'fusions_to_delete.*' => 'nullable|integer',
            'onduleurs_to_delete' => 'nullable|array',
            'onduleurs_to_delete.*' => 'nullable|integer',
            'cameras_new_serials'    => 'nullable|array',
            'cameras_new_serials.*'  => 'nullable|string',
            'cameras_existing_ids'   => 'nullable|array',
            'cameras_existing_ids.*' => 'nullable|integer',
            'cameras_to_delete'      => 'nullable|array',
            'cameras_to_delete.*'    => 'nullable|integer',
        ]);

        $station->update($request->only([
            'code_sap', 'nom_station', 'type_station', 'statut_de_la_station', 
            'fusion_installe', 'telejaugeage_installe', 'fidelite', 
            'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'SNTL', 'adresse_ip'
        ]));

        $station->sntl_code = $request->SNTL ? $request->sntl_code : null;
        $station->save();

        // Task 2: Handle TPE deletions — only detach TPEs explicitly marked for removal
        $tpesToDelete = ($request->has('tpes_to_delete') && is_array($request->tpes_to_delete))
            ? array_filter(array_map('intval', $request->tpes_to_delete))
            : [];

        foreach ($tpesToDelete as $tpeId) {
            $station->tpes()->detach($tpeId);
        }

        // Reload TPEs after deletion, detach remaining, then re-attach from serial arrays
        $station->load('tpes');
        $station->tpes()->detach();

        // Handle fusion deletions
        $fusionsToDelete = ($request->has('fusions_to_delete') && is_array($request->fusions_to_delete))
            ? array_filter(array_map('intval', $request->fusions_to_delete))
            : [];
        foreach ($fusionsToDelete as $fusionId) {
            $station->fusions()->detach($fusionId);
        }

        // Handle fusion
        if ($request->fusion_installe === 'Oui') {
            // Only detach remaining (non-deleted) fusions, then re-attach
            $station->fusions()->detach();
            $fusion = Fusion::create([
                'num_serie_fusion' => $request->num_serie_fusion,
                'version' => $request->version,
            ]);
            $station->fusions()->attach($fusion->ID_fusion);
        } else {
            // If no new fusion, don't detach all — only the ones explicitly deleted above
        }

        // Link existing TPEs by ID
        if ($request->has('tpes_existing_ids') && is_array($request->tpes_existing_ids)) {
            foreach ($request->tpes_existing_ids as $tpeId) {
                if (!empty($tpeId)) {
                    $station->tpes()->syncWithoutDetaching([(int)$tpeId]);
                }
            }
        }

        // Re-attach android TPEs (firstOrCreate to reuse existing records by serial)
        if ($request->has('tpe_android_serials') && is_array($request->tpe_android_serials)) {
            foreach ($request->tpe_android_serials as $serial) {
                if (!empty($serial)) {
                    $tpe = Tpe::firstOrCreate(
                        ['num_serie' => $serial],
                        ['type_TPE' => 'Android']
                    );
                    $station->tpes()->syncWithoutDetaching([$tpe->ID]);
                }
            }
        }
        
        if ($request->has('tpe_veriphone_serials') && is_array($request->tpe_veriphone_serials)) {
            foreach ($request->tpe_veriphone_serials as $serial) {
                if (!empty($serial)) {
                    $tpe = Tpe::firstOrCreate(
                        ['num_serie' => $serial],
                        ['type_TPE' => 'Veriphone']
                    );
                    $station->tpes()->syncWithoutDetaching([$tpe->ID]);
                }
            }
        }

        // Handle onduleur deletions
        $onduleursToDelete = ($request->has('onduleurs_to_delete') && is_array($request->onduleurs_to_delete))
            ? array_filter(array_map('intval', $request->onduleurs_to_delete))
            : [];
        foreach ($onduleursToDelete as $onduleurId) {
            $station->onduleurs()->detach($onduleurId);
        }

        // Handle Onduleur
        if ($request->onduleur_installe === 'Oui' && !empty($request->onduleur_num_serie)) {
            $station->onduleurs()->detach();
            $onduleur = Onduleur::firstOrCreate(
                ['num_serie' => $request->onduleur_num_serie]
            );
            $station->onduleurs()->syncWithoutDetaching([$onduleur->id_onduleur]);
        } else {
            // If no new onduleur, don't detach all — only the ones explicitly deleted above
        }

        // Link existing Fusions by ID
        if ($request->has('fusions_existing_ids') && is_array($request->fusions_existing_ids)) {
            foreach ($request->fusions_existing_ids as $fusionId) {
                if (!empty($fusionId)) {
                    $station->fusions()->syncWithoutDetaching([(int)$fusionId]);
                }
            }
        }

        // Link existing Onduleurs by ID
        if ($request->has('onduleurs_existing_ids') && is_array($request->onduleurs_existing_ids)) {
            foreach ($request->onduleurs_existing_ids as $onduleurId) {
                if (!empty($onduleurId)) {
                    $station->onduleurs()->syncWithoutDetaching([(int)$onduleurId]);
                }
            }
        }

        // Handle Sims
        $station->sims()->detach();
        if ($request->has('sims') && is_array($request->sims)) {
            foreach ($request->sims as $simData) {
                if (!empty($simData['sim_serie']) && !empty($simData['operator'])) {
                    $sim = Sim::firstOrCreate(
                        ['sim_serie' => $simData['sim_serie']],
                        [
                            'num_appel' => !empty($simData['num_appel']) ? $simData['num_appel'] : null,
                            'operator'  => $simData['operator']
                        ]
                    );
                    $station->sims()->syncWithoutDetaching([$sim->num_appel]); // ✅ clé correcte
                }
            }
        }

        // Link existing SIMs by ID
        if ($request->has('sims_existing_ids') && is_array($request->sims_existing_ids)) {
            foreach ($request->sims_existing_ids as $simId) {
                if (!empty($simId)) {
                    $station->sims()->syncWithoutDetaching([$simId]);
                }
            }
        }

        // Handle Socle (Deletion + Addition)
        $soclesToDelete = ($request->has('socles_to_delete') && is_array($request->socles_to_delete))
            ? array_filter(array_map('intval', $request->socles_to_delete))
            : [];
            
        foreach ($soclesToDelete as $socleId) {
            $station->socles()->detach($socleId);
        }

        // Re-attach remaining existing socles
        $station->load('socles');
        $station->socles()->detach();
        foreach ($station->socles as $existingSocle) {
            if (!in_array($existingSocle->id, $soclesToDelete)) {
                $station->socles()->attach($existingSocle->id);
            }
        }

        // Link existing socles by ID
        if ($request->has('socles_existing_ids') && is_array($request->socles_existing_ids)) {
            foreach ($request->socles_existing_ids as $socleId) {
                if (!empty($socleId)) {
                    $station->socles()->syncWithoutDetaching([(int)$socleId]);
                }
            }
        }

        // Add new socles by serial
        if ($request->has('socles_series') && is_array($request->socles_series)) {
            foreach ($request->socles_series as $serie) {
                if (!empty($serie)) {
                    $socle = Socle::firstOrCreate(['socle_serie' => $serie]);
                    $station->socles()->syncWithoutDetaching([$socle->id]);
                }
            }
        }

        // Handle Peplink deletions
        $peplinksToDelete = ($request->has('peplinks_to_delete') && is_array($request->peplinks_to_delete))
            ? array_filter(array_map('intval', $request->peplinks_to_delete))
            : [];
        foreach ($peplinksToDelete as $peplinkId) {
            $station->peplinks()->detach($peplinkId);
        }

        // Link existing Peplinks by ID
        if ($request->has('peplinks_existing_ids') && is_array($request->peplinks_existing_ids)) {
            foreach ($request->peplinks_existing_ids as $peplinkId) {
                if (!empty($peplinkId)) {
                    $station->peplinks()->syncWithoutDetaching([(int)$peplinkId]);
                }
            }
        }


        // Add new Peplinks by serial (avec point d'accès)
        if ($request->has('peplinks_new_serials') && is_array($request->peplinks_new_serials)) {
            foreach ($request->peplinks_new_serials as $index => $serial) {
                if (!empty($serial)) {
                    $pointAcces = $request->peplinks_point_acces[$index] ?? null;
                    $peplink = Peplink::firstOrCreate(
                        ['num_serie' => $serial],
                        ['point_acces' => $pointAcces]
                    );
                    if (!empty($pointAcces)) {
                        $peplink->update(['point_acces' => $pointAcces]);
                    }
                    $station->peplinks()->syncWithoutDetaching([$peplink->id_peplink]);
                }
            }
        }

        // Handle Fibre Optique deletions
        $fibresToDelete = ($request->has('fibre_optiques_to_delete') && is_array($request->fibre_optiques_to_delete))
            ? array_filter(array_map('intval', $request->fibre_optiques_to_delete))
            : [];
        foreach ($fibresToDelete as $fibreId) {
            $station->fibreOptiques()->detach($fibreId);
        }

        // Link existing Fibre Optiques by ID
        if ($request->has('fibre_optiques_existing_ids') && is_array($request->fibre_optiques_existing_ids)) {
            foreach ($request->fibre_optiques_existing_ids as $fibreId) {
                if (!empty($fibreId)) {
                    $station->fibreOptiques()->syncWithoutDetaching([(int)$fibreId]);
                }
            }
        }

        // Add new Fibre Optiques by serial (avec opérateur)
        if ($request->has('fibre_optiques_new_serials') && is_array($request->fibre_optiques_new_serials)) {
            foreach ($request->fibre_optiques_new_serials as $index => $serial) {
                if (!empty($serial)) {
                    $operator = $request->fibre_optiques_operators[$index] ?? null;
                    $fibre = FibreOptique::firstOrCreate(
                        ['num_serie' => $serial],
                        ['operator' => $operator]
                    );
                    if (!empty($operator)) {
                        $fibre->update(['operator' => $operator]);
                    }
                    $station->fibreOptiques()->syncWithoutDetaching([$fibre->id_fibre_optique]);
                }
            }
        }


        // Handle Caméra deletions
        $camerasToDelete = ($request->has('cameras_to_delete') && is_array($request->cameras_to_delete))
            ? array_filter(array_map('intval', $request->cameras_to_delete))
            : [];
        foreach ($camerasToDelete as $cameraId) {
            $station->cameras()->detach($cameraId);
        }

        // Link existing Caméras
        if ($request->has('cameras_existing_ids') && is_array($request->cameras_existing_ids)) {
            foreach ($request->cameras_existing_ids as $cameraId) {
                if (!empty($cameraId)) {
                    $station->cameras()->syncWithoutDetaching([(int)$cameraId]);
                }
            }
        }

        // Add new Caméras by serial
        if ($request->has('cameras_new_serials') && is_array($request->cameras_new_serials)) {
            foreach ($request->cameras_new_serials as $serial) {
                if (!empty($serial)) {
                    $camera = \App\Models\Camera::firstOrCreate(
                        ['camera_serie' => $serial]  // ← camera_serie pas num_serie
                    );
                    $station->cameras()->syncWithoutDetaching([$camera->id]);  // ← id pas camera_id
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

        return redirect()->route('stations.detail')->with('message', 'Station supprimée avec succès.');
    }

    /**
     * Export a single station to Word 
     */
    public function exportWord(Station $station)
    {
        $station->load(['tpes', 'fusions', 'sims', 'onduleurs', 'socles', 'peplinks', 'fibreOptiques']);

        $phpWord = new PhpWord();
        $phpWord->setDefaultFontName('Calibri');
        $phpWord->setDefaultFontSize(11);

        $section = $phpWord->addSection([
            'marginTop' => 1000,
            'marginBottom' => 1000,
            'marginLeft' => 1200,
            'marginRight' => 1200,
        ]);

        // ── Winxo Logo ──
        $logoPath = public_path('images/winxo-logo.png');
        if (file_exists($logoPath)) {
            $section->addImage($logoPath, [
                'width' => 100,
                'height' => 50,
                'alignment' => Jc::CENTER,
            ]);
            $section->addTextBreak(1);
        }

        // ── Title ──
        $section->addText(
            'Fiche Station — ' . $station->nom_station,
            ['bold' => true, 'size' => 16, 'color' => '0A1E3D'],
            ['alignment' => Jc::CENTER, 'spaceAfter' => 200]
        );
        $section->addTextBreak(1);

        // ── Shared styles ──
        $tableStyle = ['borderSize' => 4, 'borderColor' => 'CCCCCC', 'cellMargin' => 80];
        $headerFont = ['bold' => true, 'color' => 'FFFFFF', 'size' => 10];
        $headerBg = ['bgColor' => '0A1E3D'];
        $valueFont = ['size' => 10, 'color' => '1a2138'];
        $sectionTitleFont = ['bold' => true, 'size' => 13, 'color' => '0A1E3D'];

        $tpeTotal = ($station->nombre_de_tpe_android ?? 0) + ($station->nombre_de_tpe_veriphone ?? 0);

        // ── Main Info Table ──
        $phpWord->addTableStyle('StationTable', $tableStyle);
        $table = $section->addTable('StationTable');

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

        $table->addRow(400);
        $table->addCell(3500, $headerBg)->addText('Attribut', $headerFont);
        $table->addCell(6000, $headerBg)->addText('Valeur', $headerFont);

        foreach ($rows as $i => $row) {
            $bgColor = $i % 2 === 0 ? 'F8F9FC' : 'FFFFFF';
            $table->addRow();
            $table->addCell(3500, ['bgColor' => $bgColor])->addText($row[0], ['bold' => true, 'size' => 10, 'color' => '5a6478']);
            $table->addCell(6000, ['bgColor' => $bgColor])->addText($row[1], $valueFont);
        }

        // ── All Materiels in One Table ──
        $materielRows = [];

        foreach ($station->tpes as $tpe) {
            $materielRows[] = ['TPE', $tpe->num_serie, $tpe->type_TPE];
        }
        foreach ($station->fusions as $fusion) {
            $materielRows[] = ['Fusion', $fusion->num_serie_fusion, 'Version: ' . ($fusion->version ?? '—')];
        }
        foreach ($station->onduleurs as $ond) {
            $materielRows[] = ['Onduleur', $ond->num_serie, '—'];
        }
        foreach ($station->sims as $sim) {
            $materielRows[] = ['SIM', $sim->sim_serie, $sim->operator . ' | ' . ($sim->num_appel ?? '—')];
        }
        foreach ($station->socles as $socle) {
            $materielRows[] = ['Socle', $socle->socle_serie, '—'];
        }
        foreach ($station->peplinks as $peplink) {
            $materielRows[] = ['Peplink', $peplink->num_serie, '—'];
        }
        foreach ($station->fibreOptiques as $fibre) {
            $materielRows[] = ['Fibre Optique', $fibre->num_serie, '—'];
        }

        if (!empty($materielRows)) {
            $section->addTextBreak(1);
            $section->addText('Matériels', $sectionTitleFont);

            $phpWord->addTableStyle('MaterielTable', $tableStyle);
            $matTable = $section->addTable('MaterielTable');

            $matTable->addRow(400);
            $matTable->addCell(2500, $headerBg)->addText('Type', $headerFont);
            $matTable->addCell(3500, $headerBg)->addText('N° Série', $headerFont);
            $matTable->addCell(3500, $headerBg)->addText('Détails', $headerFont);

            foreach ($materielRows as $i => $cols) {
                $bgColor = $i % 2 === 0 ? 'F8F9FC' : 'FFFFFF';
                $matTable->addRow();
                $matTable->addCell(2500, ['bgColor' => $bgColor])->addText($cols[0], ['bold' => true, 'size' => 10, 'color' => '5a6478']);
                $matTable->addCell(3500, ['bgColor' => $bgColor])->addText($cols[1], $valueFont);
                $matTable->addCell(3500, ['bgColor' => $bgColor])->addText($cols[2], $valueFont);
            }
        }

        // ── Footer ──
        $section->addTextBreak(2);
        $section->addText(
            'Généré le ' . now()->format('d/m/Y à H:i'),
            ['italic' => true, 'size' => 8, 'color' => '9ca3b4'],
            ['alignment' => Jc::CENTER]
        );

        $fileName = 'station_' . $station->code_sap . '.docx';
        $path = storage_path('app/' . $fileName);

        $objWriter = \PhpOffice\PhpWord\IOFactory::createWriter($phpWord, 'Word2007');
        $objWriter->save($path);

        return response()->download($path)->deleteFileAfterSend(true);
    }

    /**
     * Generate "Accusé de Réception TPE" DOCX document
     */
    public function generateAccuseReception(Station $station, Request $request)
    {
        $station->load(['tpes', 'socles']);

        $tpeId = $request->query('tpe_id');
        $tpeSerie = $request->query('tpe_serie');
        $socleId = $request->query('socle_id');

        // Find TPE by ID or by serial number
        if ($tpeId) {
            $tpe = \App\Models\Tpe::find($tpeId);
        } elseif ($tpeSerie) {
            $tpe = \App\Models\Tpe::where('num_serie', $tpeSerie)->first();
        } else {
            $tpe = $station->tpes->first();
        }
        $socle = $socleId ? Socle::find($socleId) : $station->socles->first();

        $stationName = strtoupper($station->nom_station ?? '');
        $date = now()->format('d/m/Y');
        $tpeSerie = $tpe ? $tpe->num_serie : '—';
        $socleSerie = $socle ? $socle->socle_serie : '—';

        $phpWord = new PhpWord();
        $phpWord->setDefaultFontName('Calibri');
        $phpWord->setDefaultFontSize(11);

        $section = $phpWord->addSection([
            'marginTop' => 1200,
            'marginBottom' => 1200,
            'marginLeft' => 1200,
            'marginRight' => 1200,
        ]);

        // Title: ACCUSÉ DE RÉCEPTION TPE
        $section->addText(
            'ACCUSE DE RECEPTION TPE',
            ['bold' => true, 'size' => 16, 'name' => 'Calibri'],
            ['alignment' => Jc::CENTER, 'spaceAfter' => 200]
        );

        $section->addTextBreak(1);

        // DESTINATAIRE line
        $destRun = $section->addTextRun(['alignment' => Jc::CENTER, 'spaceAfter' => 0]);
        $destRun->addText('DESTINATAIRE : ', ['underline' => 'single', 'size' => 11]);
        $destRun->addText('STATION ' . $stationName, ['underline' => 'single', 'bold' => true, 'size' => 11]);

        // DATE line
        $dateRun = $section->addTextRun(['alignment' => Jc::CENTER, 'spaceAfter' => 400]);
        $dateRun->addText('DATE : LE ', ['underline' => 'single', 'size' => 11]);
        $dateRun->addText($date, ['underline' => 'single', 'bold' => true, 'size' => 11]);

        $section->addTextBreak(2);

        // Body paragraph 1
        $para1 = $section->addTextRun(['spaceAfter' => 100]);
        $para1->addText('Conformément aux termes de la convention d\'acceptation des cartes de paiement WINXO,', ['size' => 11]);

        $para2 = $section->addTextRun(['spaceAfter' => 100]);
        $para2->addText('Signée conjointement par le gérant de la ', ['size' => 11]);
        $para2->addText('STATION ' . $stationName, ['bold' => true, 'size' => 13]);

        $section->addText(
            'le Président Directeur Général de WINXO, et dans le cadre du déploiement du nouveau système monétique PETROCARD, WINXO procède à la livraison des éléments suivants :',
            ['size' => 11],
            ['spaceAfter' => 200]
        );

        // Bullet points with mixed formatting (bold serial numbers)
        $tpeBullet = $section->addTextRun(['indentation' => ['left' => 720], 'spaceAfter' => 100]);
        $tpeBullet->addText('•  Terminal point de vente (TPE) ANDROID, numéro de série : ', ['size' => 11]);
        $tpeBullet->addText($tpeSerie, ['bold' => true, 'size' => 11]);

        $socleBullet = $section->addTextRun(['indentation' => ['left' => 720], 'spaceAfter' => 200]);
        $socleBullet->addText('•  SOCLE ANDROID, numéro de série : ', ['size' => 11]);
        $socleBullet->addText($socleSerie, ['bold' => true, 'size' => 11]);

        $section->addTextBreak(1);

        // Responsibility paragraph
        $section->addText(
            'Nous vous informons que tous ces équipements et ces accessoires sont sous votre responsabilité. En cas de perte, de vol ou de dégradation, WINXO se réserve le droit de vous facturer les équipements ou les accessoires perdus, volés ou dégradés.',
            ['size' => 11],
            ['spaceAfter' => 200]
        );

        $section->addTextBreak(1);

        // Receipt paragraph
        $section->addText(
            'Pour la bonne forme, nous vous prions d\'accuser réception de la présente établie en deux exemplaires et de nous retourner un exemplaire dûment signé et cacheté par vos soins.',
            ['size' => 11],
            ['spaceAfter' => 200]
        );

        $section->addTextBreak(1);

        $section->addText(
            'Nous vous en souhaitons une bonne réception',
            ['size' => 11],
            ['spaceAfter' => 400]
        );

        $section->addTextBreak(3);

        // Signature block: SI on left, gérant de la Station on right
        $sigTable = $section->addTable();
        $sigTable->addRow();
        $sigTable->addCell(4500)->addText('SI', ['bold' => true, 'size' => 11]);
        $sigTable->addCell(4500)->addText('gérant de la Station', ['bold' => false, 'size' => 11], ['alignment' => Jc::END]);

        $section->addTextBreak(2);

        // Date block
        $dateTable = $section->addTable();
        $dateTable->addRow();
        $dateTable->addCell(4500)->addText('Date :', ['bold' => true, 'size' => 11]);
        $dateTable->addCell(4500)->addText('Date :', ['bold' => true, 'size' => 11], ['alignment' => Jc::END]);

        // Save and download
        $fileName = 'accuse_reception_' . $station->code_sap . '_' . ($tpe ? $tpe->num_serie : 'tpe') . '.docx';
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

        $export = new StationsExport($request->all());
        // On passe tous les filtres (colonnes, search, ids sélectionnés)
        // dd($request->all());
        $filename = 'Stations_Export_' . now()->format('d-m-Y_H-i') . '.xlsx';
        
        return $export -> download($filename);
    }
    /**
 * Affiche la page de prévisualisation de l'export
 */
    public function exportView(Request $request)
    {
        $query = Station::query();
        $search = $request->query('search', '');
        $status = $request->query('status', 'all');
        $type = $request->query('type', 'all');
        $sortBy = $request->query('sort_by', '');
        $sortDir = $request->query('sort_dir', 'asc');
        $tpeMin = $request->query('tpe_min', '');
        $veriphoneMin = $request->query('veriphone_min', '');
        $sntlFilter = $request->query('sntl_filter', 'all');
        $operateurFilter = $request->query('operateur_filter', 'all');

        // Global stats across all stations (unfiltered but active only)
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();
        $totalTPE = Station::where('FLAG', true)->sum('nombre_de_tpe_installes');

        // Get distinct station types for filter dropdown
        $stationTypes = Station::select('type_station')
            ->distinct()
            ->where('FLAG', true)
            ->whereNotNull('type_station')
            ->where('type_station', '!=', '')
            ->orderBy('type_station')
            ->pluck('type_station');

        // Get distinct SIM operators for filter dropdown
        $operators = Sim::select('operator')
            ->distinct()
            ->whereNotNull('operator')
            ->where('operator', '!=', '')
            ->orderBy('operator')
            ->pluck('operator');

        // Build the query for filtering and pagination
        $query = Station::where('FLAG', true)->with(['fusions', 'sims', 'peplinks', 'fibreOptiques', 'onduleurs', 'socles']);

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

        if ($operateurFilter !== 'all' && $operateurFilter) {
            $query->whereHas('sims', function ($q) use ($operateurFilter) {
                $q->where('operator', $operateurFilter);
            });
        }

        // Sorting
        $allowedSorts = ['code_sap', 'nom_station', 'type_station', 'statut_de_la_station', 'fusion_installe', 'telejaugeage_installe', 'fidelite', 'nombre_de_tpe_android', 'nombre_de_tpe_veriphone', 'SNTL'];
        if ($sortBy && in_array($sortBy, $allowedSorts)) {
            $query->orderBy($sortBy, $sortDir === 'desc' ? 'desc' : 'asc');
        }
        // Special sort for tpe_total (computed)
        if ($sortBy === 'tpe_total') {
            $query->orderByRaw('(COALESCE(nombre_de_tpe_android, 0) + COALESCE(nombre_de_tpe_veriphone, 0)) ' . ($sortDir === 'desc' ? 'DESC' : 'ASC'));
        }

        $stations = $query->paginate(20)->withQueryString();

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

        if ($operateurFilter !== 'all' && $operateurFilter) {
            $chartQuery->whereHas('sims', function ($q) use ($operateurFilter) {
                $q->where('operator', $operateurFilter);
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

        return Inertia::render('Stations/Export', [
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
                'operateur_filter' => $operateurFilter,
            ],
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
                'totalTPE' => (int)$totalTPE,
            ],
            'stationTypes' => $stationTypes,
            'operators' => $operators,
            'chartData' => $chartData,
        ]);
    }
}


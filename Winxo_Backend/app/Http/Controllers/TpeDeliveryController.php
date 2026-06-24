<?php

namespace App\Http\Controllers;

use App\Mail\DeliveryNotificationMail;
use App\Models\TpeDelivery;
use App\Models\Station;
use App\Models\Tpe;
use App\Models\Fusion;
use App\Models\Sim;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;

class TpeDeliveryController extends Controller
{
    /**
     * List all delivery records (dev team, auth-protected).
     */
    public function index()
    {
        $deliveries = TpeDelivery::orderByDesc('created_at')->get();
        $totalStations = Station::where('FLAG', true)->count();
        $totalActive = Station::where('FLAG', true)->where('statut_de_la_station', 'Opérationnelle')->count();
        $totalInactive = Station::where('FLAG', true)->where('statut_de_la_station', '!=', 'Opérationnelle')->count();


        return Inertia::render('Formulaires/Index', [
            'deliveries' => $deliveries,
            'stats' => [
                'totalStations' => $totalStations,
                'totalActive' => $totalActive,
                'totalInactive' => $totalInactive,
            ],
        ]);
    }

    /**
     * Show the form to create a new delivery record (dev team, auth-protected).
     */
    public function create()
    {
        return Inertia::render('Formulaires/Create');
    }

    /**
     * Store a new delivery record (dev team, auth-protected).
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'code_sap' => 'required|string|max:50',
            'superviseur' => 'required|email|max:255',
            'technology_type' => 'required|in:TPE,Fusion,SIM',
            'type_tpe' => 'required_if:technology_type,TPE|nullable|in:Android,Veriphone',
            'tpe_num_serie' => 'required_if:technology_type,TPE|nullable|string|max:255',
            'sim_num_appel' => 'required_if:technology_type,SIM|nullable|string|max:255',
            'sim_serie' => 'required_if:technology_type,SIM|nullable|string|max:255',
            'sim_operator' => 'required_if:technology_type,SIM|nullable|string|max:255',
            'fusion_num_serie' => 'required_if:technology_type,Fusion|nullable|string|max:255',
            'fusion_version' => 'required_if:technology_type,Fusion|nullable|string|max:255',
        ]);

        $validated['token'] = TpeDelivery::generateToken();

        $delivery = TpeDelivery::create($validated);

        // Send notification email to supervisor + constant recipients from config
        $recipients = [$delivery->superviseur];
        $ccString = config('app.report_recipients', '');
        $cc = array_filter(array_map('trim', explode(',', $ccString)));

        Mail::to($recipients)
            ->cc($cc)
            ->send(new DeliveryNotificationMail($delivery));

        return redirect()->route('formulaires.index');
    }

    /**
     * Show the public supervisor form (no auth required).
     * Dev fields are read-only; only the delivery confirmation radio is editable.
     */
    public function showForm(string $token)
    {
        $delivery = TpeDelivery::where('token', $token)->firstOrFail();

        return Inertia::render('Formulaires/Formulaire', [
            'delivery' => $delivery,
            'token' => $token,
        ]);
    }

    /**
     * Handle the supervisor form submission (no auth required).
     * SECURITY: Only the livraison_confirmee field is updated.
     * All dev-team fields (code_sap, superviseur, type_tpe) are ignored.
     *
     * BUSINESS LOGIC: When confirmed "Oui", the matching station's
     * TPE count is incremented (transaction-safe, duplicate-proof).
     */
    public function submitForm(Request $request, string $token)
    {
        $delivery = TpeDelivery::where('token', $token)->firstOrFail();

        // Prevent double confirmation — if already submitted, reject
        if ($delivery->livraison_confirmee !== null) {
            return redirect()->back()->with('status', 'Ce formulaire a déjà été soumis.');
        }

        $validated = $request->validate([
            'livraison_confirmee' => 'required|in:Oui,Non',
        ]);

        // Use a database transaction for atomicity
        DB::transaction(function () use ($delivery, $validated) {
            // Lock the delivery row to prevent race conditions
            $delivery = TpeDelivery::where('id', $delivery->id)->lockForUpdate()->first();

            // Double-check inside transaction (another request may have confirmed)
            if ($delivery->livraison_confirmee !== null) {
                return;
            }

            // Update delivery confirmation
            $delivery->update([
                'livraison_confirmee' => $validated['livraison_confirmee'],
            ]);

            // If confirmed "Oui", insert the record into the appropriate table
            if ($validated['livraison_confirmee'] === 'Oui') {
                $station = Station::where('code_sap', $delivery->code_sap)->first();

                if ($station) {
                    if ($delivery->technology_type === 'TPE') {
                        // Create TPE record
                        $tpe = Tpe::create([
                            'num_serie' => $delivery->tpe_num_serie ?? 'Inconnu',
                            'type_TPE' => $delivery->type_tpe,
                        ]);
                        $tpe->stations()->attach($station->numero);

                        // Then increment the station counter (as per previous logic)
                        if (strtolower($delivery->type_tpe) === 'android') {
                            $station->nombre_de_tpe_android = ($station->nombre_de_tpe_android ?? 0) + 1;
                        } elseif (strtolower($delivery->type_tpe) === 'veriphone') {
                            $station->nombre_de_tpe_veriphone = ($station->nombre_de_tpe_veriphone ?? 0) + 1;
                        }
                        $station->save();
                    } elseif ($delivery->technology_type === 'Fusion') {
                        // Create Fusion record
                        $fusion = Fusion::create([
                            'num_serie_fusion' => $delivery->fusion_num_serie ?? 'Inconnu',
                            'version' => $delivery->fusion_version ?? 'Inconnue',
                        ]);
                        $fusion->stations()->attach($station->numero);
                    } elseif ($delivery->technology_type === 'SIM') {
                        // Create SIM record
                        $sim = Sim::create([
                            'num_appel' => $delivery->sim_num_appel ?? 'Inconnu',
                            'sim_serie' => $delivery->sim_serie ?? 'Inconnue',
                            'operator' => $delivery->sim_operator ?? 'Inconnu',
                        ]);
                        $sim->stations()->attach($station->numero);
                    }
                }
            }
        });

        return redirect()->back()->with('status', 'Confirmation enregistrée avec succès.');
    }
}

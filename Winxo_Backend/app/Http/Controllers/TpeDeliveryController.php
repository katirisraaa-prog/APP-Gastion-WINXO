<?php

namespace App\Http\Controllers;

use App\Models\TpeDelivery;
use App\Models\Station;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class TpeDeliveryController extends Controller
{
    /**
     * List all delivery records (dev team, auth-protected).
     */
    public function index()
    {
        $deliveries = TpeDelivery::orderByDesc('created_at')->get();

        return Inertia::render('Formulaires/Index', [
            'deliveries' => $deliveries,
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
            'superviseur' => 'required|string|max:255',
            'type_tpe' => 'required|in:Android,Veriphone',
        ]);

        $validated['token'] = TpeDelivery::generateToken();

        TpeDelivery::create($validated);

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

            // If confirmed "Oui", increment the matching station's TPE count
            if ($validated['livraison_confirmee'] === 'Oui') {
                $station = Station::where('code_sap', $delivery->code_sap)->first();

                if ($station) {
                    if (strtolower($delivery->type_tpe) === 'android') {
                        $station->nombre_de_tpe_android = ($station->nombre_de_tpe_android ?? 0) + 1;
                    }
                    elseif (strtolower($delivery->type_tpe) === 'veriphone') {
                        $station->nombre_de_tpe_veriphone = ($station->nombre_de_tpe_veriphone ?? 0) + 1;
                    }
                    // nombre_de_tpe_installes is a generated column, auto-updates
                    $station->save();
                }
            }
        });

        return redirect()->back()->with('status', 'Confirmation enregistrée avec succès.');
    }
}

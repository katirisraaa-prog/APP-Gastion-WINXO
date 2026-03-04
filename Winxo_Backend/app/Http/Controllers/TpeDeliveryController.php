<?php

namespace App\Http\Controllers;

use App\Models\TpeDelivery;
use Illuminate\Http\Request;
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
     */
    public function submitForm(Request $request, string $token)
    {
        $delivery = TpeDelivery::where('token', $token)->firstOrFail();

        $validated = $request->validate([
            'livraison_confirmee' => 'required|in:Oui,Non',
        ]);

        // Only update the delivery confirmation — ignore everything else
        $delivery->update([
            'livraison_confirmee' => $validated['livraison_confirmee'],
        ]);

        return redirect()->back()->with('status', 'Confirmation enregistrée avec succès.');
    }
}

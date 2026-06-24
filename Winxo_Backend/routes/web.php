<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\StationController;
use App\Http\Controllers\TpeDeliveryController;
use App\Http\Controllers\TpeController;
use App\Http\Controllers\FusionController;
use App\Http\Controllers\SimController;
use App\Http\Controllers\OnduleurController;
use App\Http\Controllers\SocleController;
use App\Http\Controllers\TransferController;
use App\Http\Controllers\CameraController;
use App\Http\Controllers\PeplinkController;
use App\Http\Controllers\FibreOptiqueController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return redirect()->route('stations.index');
});

Route::get('/dashboard', function () {
    return redirect()->route('stations.index');
})->middleware(['auth', 'verified'])->name('dashboard');

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class , 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class , 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class , 'destroy'])->name('profile.destroy');
    Route::post('/profile/create-user', [ProfileController::class , 'createUser'])->name('profile.create-user');

    // Station routes (protected)
    Route::get('/stations/export', [StationController::class , 'exportView'])->name('stations.export');
    Route::get('/stations', [StationController::class , 'index'])->name('stations.index');
    Route::get('/stations/detail',[StationController::class , 'detail'])->name('stations.detail');
    Route::get('/stations/create', [StationController::class , 'create'])->name('stations.create');
    Route::get('/stations/exportExcel', [StationController::class , 'exportExcel'])->name('stations.excel');
    Route::get('/stations/{station}', [StationController::class , 'show'])->name('stations.show');
    Route::get('/stations/{station}/edit', [StationController::class , 'edit'])->name('stations.edit');
    Route::get('/stations/{station}/export-word', [StationController::class , 'exportWord'])->name('stations.export-word');
    Route::get('/stations/{station}/accuse-reception', [StationController::class , 'generateAccuseReception'])->name('stations.accuse-reception');
    Route::post('/stations', [StationController::class , 'store'])->name('stations.store');
    Route::put('/stations/{station}', [StationController::class , 'update'])->name('stations.update');
    Route::delete('/stations/{station}', [StationController::class , 'destroy'])->name('stations.destroy');



    // Asset routes (protected)
    Route::resource('tpes', TpeController::class)->except(['show']);
    Route::resource('fusions', FusionController::class)->except(['show']);
    Route::resource('sims', SimController::class)->except(['show']);
    Route::resource('onduleurs', OnduleurController::class)->except(['show']);
    Route::resource('socles', SocleController::class)->except(['show']);
    Route::resource('cameras', CameraController::class)->except(['show']);
    Route::resource('peplinks', PeplinkController::class)->except(['show']);
    Route::resource('fibres-optiques', FibreOptiqueController::class)
    ->parameters(['fibres-optiques' => 'fibre_optique'])
    ->except(['show']);
    // Formulaire routes (protected — dev team)
    Route::get('/formulaires', [TpeDeliveryController::class , 'index'])->name('formulaires.index');
    Route::get('/formulaires/create', [TpeDeliveryController::class , 'create'])->name('formulaires.create');
    Route::post('/formulaires', [TpeDeliveryController::class , 'store'])->name('formulaires.store');

    // Transfer routes
    Route::get('/transferts/create', [TransferController::class, 'create'])->name('transferts.create');
    Route::get('/transferts/items', [TransferController::class, 'getItems'])->name('transferts.items');
    Route::post('/transferts', [TransferController::class, 'store'])->name('transferts.store');
});

// Public supervisor form (no auth required)
Route::get('/formulaire/{token}', [TpeDeliveryController::class , 'showForm'])->name('formulaires.show');
Route::post('/formulaire/{token}', [TpeDeliveryController::class , 'submitForm'])->name('formulaires.submit');

require __DIR__ . '/auth.php';

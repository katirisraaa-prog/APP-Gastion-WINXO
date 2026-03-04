<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\StationController;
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

    // Station routes (protected)
    Route::get('/stations', [StationController::class , 'index'])->name('stations.index');
    Route::get('/stations/create', [StationController::class , 'create'])->name('stations.create');
    Route::get('/stations/{station}', [StationController::class , 'show'])->name('stations.show');
    Route::post('/stations', [StationController::class , 'store'])->name('stations.store');
    Route::put('/stations/{station}', [StationController::class , 'update'])->name('stations.update');
    Route::delete('/stations/{station}', [StationController::class , 'destroy'])->name('stations.destroy');
});

require __DIR__ . '/auth.php';

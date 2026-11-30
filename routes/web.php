<?php

use App\Http\Controllers\Auth\GoogleAuthController;
use App\Http\Controllers\BillingController;
use App\Http\Controllers\CvController;
use App\Http\Controllers\ReceiptController;
use App\Models\Plan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function (Request $request) {
    $user = $request->user();

    return Inertia::render('welcome', [
        // Lets a returning user jump straight back into their most recent CV.
        'latestCv' => $user?->cvs()->latest('updated_at')->first(['id', 'title', 'updated_at']),
        'cvCount' => $user?->cvs()->count() ?? 0,
        'plans' => Plan::active()->get(),
    ]);
})->name('home');

Route::get('pricing', [BillingController::class, 'pricing'])->name('pricing');

// Google OAuth routes (must be before auth middleware group)
Route::get('/auth/google/redirect', [GoogleAuthController::class, 'redirectToGoogle'])->name('auth.google.redirect');
Route::get('/auth/google/callback', [GoogleAuthController::class, 'handleGoogleCallback'])->name('auth.google.callback');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', [CvController::class, 'index'])->name('dashboard');

    Route::post('cv/avatar', [CvController::class, 'uploadAvatar'])->name('cv.avatar');

    Route::resource('cv', CvController::class)->names([
        'index' => 'cv.index',
        'create' => 'cv.create',
        'store' => 'cv.store',
        'edit' => 'cv.edit',
        'update' => 'cv.update',
        'destroy' => 'cv.destroy',
    ])->except(['show']);

    Route::post('cv/{cv}/duplicate', [CvController::class, 'duplicate'])->name('cv.duplicate');
    Route::get('cv/{cv}/ats', [CvController::class, 'ats'])->name('cv.ats');

    // Billing: plans → order → payment proof → admin review
    Route::get('billing', [BillingController::class, 'index'])->name('billing.index');
    Route::post('orders', [BillingController::class, 'store'])->name('orders.store');
    Route::get('orders/{order}', [BillingController::class, 'show'])->name('orders.show');
    Route::post('orders/{order}/pay', [BillingController::class, 'pay'])->name('orders.pay');
    Route::post('orders/{order}/cancel', [BillingController::class, 'cancel'])->name('orders.cancel');
    Route::get('payments/{payment}/receipt', ReceiptController::class)->name('payments.receipt');

    // Jawwal Pay API: mobile → OTP by SMS → confirm
    Route::post('orders/{order}/jawwal', [\App\Http\Controllers\JawwalPayController::class, 'start'])->middleware('throttle:6,1')->name('orders.jawwal.start');
    Route::post('orders/{order}/jawwal/{payment}/confirm', [\App\Http\Controllers\JawwalPayController::class, 'confirm'])->middleware('throttle:10,1')->name('orders.jawwal.confirm');
    Route::post('orders/{order}/jawwal/{payment}/cancel', [\App\Http\Controllers\JawwalPayController::class, 'cancel'])->middleware('throttle:10,1')->name('orders.jawwal.cancel');

    // Partner (marketer) dashboard
    Route::get('partner', \App\Http\Controllers\PartnerController::class)->middleware('partner')->name('partner.dashboard');
});

Route::get('cv/{cv}/preview', [CvController::class, 'preview'])->name('cv.preview');

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
require __DIR__.'/admin.php';

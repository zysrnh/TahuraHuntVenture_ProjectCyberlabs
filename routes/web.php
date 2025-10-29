<?php

use App\Http\Controllers\ComingSoonController;
use App\Http\Controllers\FullRegistrationController;
use App\Http\Controllers\Registration\InaugurationController;
use App\Http\Controllers\Registration\SeminarController;
use App\Http\Controllers\RegistrationController;
use App\Http\Controllers\RegistrationSACController;
use App\Http\Controllers\RegistrationSACOpeningCeremonyController;
use App\Http\Controllers\RegistrationSACPersConferenceController;
use App\Http\Controllers\RegistrationSACPersController;
use App\Http\Controllers\RegistrationSACVipController;
use App\Http\Controllers\RegistrationSuccessController;
use App\Http\Controllers\PlayerScoringController;
use App\Http\Controllers\VolunteerController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\LeaderboardController;
use Illuminate\Support\Facades\Route;

/*
|--------------------------------------------------------------------------
| Storage Link Helper
|--------------------------------------------------------------------------
*/
Route::get('/storage-link', function () {
    $targetFolder = $_SERVER['DOCUMENT_ROOT'] . '/laravel/storage/app/public';
    $linkFolder = $_SERVER['DOCUMENT_ROOT'] . '/storage';
    $success = symlink($targetFolder, $linkFolder);
    echo 'Symlink completed ' . $success;
});

/*
|--------------------------------------------------------------------------
| Default Redirect
|--------------------------------------------------------------------------
*/
Route::redirect('/', 'form/registration');

/*
|--------------------------------------------------------------------------
| Registrations
|--------------------------------------------------------------------------
*/
Route::get('/full', FullRegistrationController::class)->name('full_registration');

Route::get('/registration/{registration}/success', RegistrationSuccessController::class)
    ->name('registration_success')
    ->middleware(['signed']);

/*
|--------------------------------------------------------------------------
| Pelantikan
|--------------------------------------------------------------------------
*/
Route::prefix('/pelantikan')->name('pelantikan.')->group(function () {
    Route::get('/', [InaugurationController::class, 'showWelcome'])->name('show_welcome');
    Route::get('/registration', [InaugurationController::class, 'showForm'])->name('show_form');
    Route::post('/registration', [InaugurationController::class, 'submitForm'])->name('submit_form');
});

/*
|--------------------------------------------------------------------------
| Archery Registration (Tahura)
|--------------------------------------------------------------------------
*/
Route::prefix('/form')->name('form.')->group(function () {
    Route::get('/', [SeminarController::class, 'showWelcome'])->name('show_welcome');
    Route::get('/registration', [SeminarController::class, 'showForm'])->name('show_form');
    Route::post('/prepare-checkout', [SeminarController::class, 'prepareCheckout'])->name('prepare_checkout');
});

/*
|--------------------------------------------------------------------------
| Faspay Xpress Payments
|--------------------------------------------------------------------------
*/
Route::prefix('payment')->name('payment.')->group(function () {
    Route::get('/checkout', [PaymentController::class, 'checkout'])->name('checkout');
    Route::post('/process', [PaymentController::class, 'processPayment'])->name('process');
    Route::get('/waiting/{registrationId}', [PaymentController::class, 'waiting'])->name('waiting');
    Route::get('/success/{registrationId}', [PaymentController::class, 'success'])->name('success');
    Route::get('/status/{registrationId}', [PaymentController::class, 'checkStatus'])->name('check_status');

    // ✅ Faspay callback (notifikasi pembayaran)
    Route::post('/faspay/callback', [PaymentController::class, 'callback'])->name('faspay.callback');

    // Dev / simulator (Xpress tidak pakai)
    Route::get('/dev-simulator/{trxId}/{channel}', [PaymentController::class, 'devSimulator'])->name('faspay.dev-simulator');
    Route::post('/dev-simulate-success', [PaymentController::class, 'devSimulateSuccess'])->name('faspay.dev-simulate-success');
});

// Legacy Midtrans callback (biarkan agar backward compatible)
Route::post('/payment/callback', [PaymentController::class, 'callback'])->name('payment.callback');

/*
|--------------------------------------------------------------------------
| Alias untuk kompatibilitas React lama
|--------------------------------------------------------------------------
*/
Route::post('/faspay/checkout', [SeminarController::class, 'prepareCheckout'])
    ->name('faspay.checkout'); // 🔧 agar axios.post('/faspay/checkout') tetap berfungsi

/*
|--------------------------------------------------------------------------
| Player Scoring
|--------------------------------------------------------------------------
*/
Route::prefix('player')->name('player.')->group(function () {
    Route::get('/login', [PlayerScoringController::class, 'showLogin'])->name('login');
    Route::post('/authenticate', [PlayerScoringController::class, 'authenticate'])->name('authenticate');
    Route::get('/profile', [PlayerScoringController::class, 'showProfile'])->name('profile');
    Route::get('/select-round', [PlayerScoringController::class, 'selectRound'])->name('selectRound');
    Route::get('/dashboard', [PlayerScoringController::class, 'index'])->name('dashboard');
    Route::get('/scoring', [PlayerScoringController::class, 'index'])->name('scoring');
    Route::get('/history', [PlayerScoringController::class, 'showHistory'])->name('history');
    Route::get('/score/detail', [PlayerScoringController::class, 'getScoreDetail'])->name('score.detail');
    Route::post('/score/save-to-history', [PlayerScoringController::class, 'saveToHistory'])->name('score.saveToHistory');
    Route::post('/logout', [PlayerScoringController::class, 'logout'])->name('logout');

    Route::get('/leaderboard', [LeaderboardController::class, 'index'])->name('leaderboard');
});

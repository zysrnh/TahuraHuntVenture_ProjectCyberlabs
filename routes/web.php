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
use Illuminate\Support\Facades\Log;
use App\Http\Middleware\VerifyCsrfToken;

/*
|--------------------------------------------------------------------------
| Storage Link Helper
|--------------------------------------------------------------------------
*/
Route::get('/storage-link', function () {
    $targetFolder = $_SERVER['DOCUMENT_ROOT'] . '/laravel/storage/app/public';
    $linkFolder   = $_SERVER['DOCUMENT_ROOT'] . '/storage';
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
| Faspay Xpress Payments - FIXED & ORGANIZED
|--------------------------------------------------------------------------
*/
Route::prefix('payment')->name('payment.')->group(function () {
    // ✅ 1. Halaman checkout internal (preview sebelum redirect ke Faspay)
    Route::get('/checkout', [PaymentController::class, 'checkout'])->name('checkout');

    // ✅ 2. Proses simpan & redirect ke halaman pembayaran Faspay
    Route::post('/process', [PaymentController::class, 'processPayment'])->name('process');

    // ✅ 3. Return URL dari Faspay setelah user selesai/cancel
    //    PENTING: Ini endpoint yang di-set di Faspay Dashboard sebagai "Return URL"
    Route::get('/faspay/return', [PaymentController::class, 'returnFromFaspay'])
        ->name('faspay.return');

    // ✅ 4. Callback dari Faspay (server-to-server notification)
    //    PENTING: Ini endpoint yang di-set di Faspay Dashboard sebagai "Callback URL"
    Route::post('/faspay/callback', [PaymentController::class, 'callback'])
        ->withoutMiddleware([\App\Http\Middleware\VerifyCsrfToken::class])
        ->name('faspay.callback');

    // ✅ 5. Halaman waiting (untuk user yang belum selesai bayar)
    Route::get('/waiting/{registration}', [PaymentController::class, 'waiting'])->name('waiting');

    // ✅ 6. Halaman success (untuk user yang sudah bayar)
    Route::get('/success/{registration}', [PaymentController::class, 'success'])->name('success');

    // ✅ 7. API check status (untuk auto-check dari waiting page)
    Route::get('/check-status/{registration}', [PaymentController::class, 'checkStatus'])
        ->name('check_status');

    // ✅ 8. Manual BCA - Halaman instruksi transfer
   
    Route::get('/manual-bca', [PaymentController::class, 'manualBcaPage'])->name('manual_bca');

    Route::post('/check-voucher', [PaymentController::class, 'checkVoucher'])->name('check_voucher');
});

/*
|--------------------------------------------------------------------------
| ✅ TESTING ROUTES - REMOVE IN PRODUCTION!
|--------------------------------------------------------------------------
*/
if (config('app.env') !== 'production') {
    
    // ✅ Complete payment manually (langsung ke success page)
    Route::get('/test/complete-payment/{billNo}', function ($billNo) {
        
        Log::info('🧪 TEST: COMPLETE PAYMENT', ['bill_no' => $billNo]);
        
        $registrations = \App\Models\Registration::where('bill_no', $billNo)->get();
        
        if ($registrations->isEmpty()) {
            return response()->json([
                'error' => 'Registration not found',
                'bill_no' => $billNo
            ], 404);
        }
        
        foreach ($registrations as $reg) {
            $reg->update([
                'payment_status' => 'paid',
                'paid_at' => now(),
                'trx_id' => $reg->trx_id ?? ('FP_TEST_' . time()),
            ]);
            
            // Kirim WA
            try {
                \App\Jobs\SendQrToWhatsapp::dispatch($reg)->delay(now()->addSeconds(3));
                Log::info('✅ WA QUEUED', ['registration_id' => $reg->id, 'name' => $reg->name]);
            } catch (\Exception $e) {
                Log::error('❌ WA QUEUE FAILED', ['error' => $e->getMessage()]);
            }
        }
        
        // Redirect ke success page
        $firstReg = $registrations->first();
        
        return redirect()->route('payment.success', $firstReg->id)
            ->with('success', 'Payment completed successfully (TEST MODE)');
        
    })->name('test.complete.payment');
    
    // ✅ Trigger callback manually
    Route::get('/test/trigger-callback/{billNo}', function ($billNo) {
        
        Log::info('🧪 TEST: TRIGGER CALLBACK', ['bill_no' => $billNo]);
        
        // Simulate Faspay callback
        $fakeCallbackData = [
            'bill_no' => $billNo,
            'trx_id' => 'FP_TEST_' . time(),
            'payment_status_code' => '2', // 2 = paid
            'payment_channel' => 'XPRS',
            'signature' => 'dummy_for_testing',
        ];
        
        $controller = app(\App\Http\Controllers\PaymentController::class);
        $request = \Illuminate\Http\Request::create(
            '/payment/faspay/callback',
            'POST',
            $fakeCallbackData
        );
        
        $response = $controller->callback($request);
        
        $registrations = \App\Models\Registration::where('bill_no', $billNo)->get();
        
        return response()->json([
            'message' => 'Manual callback triggered',
            'bill_no' => $billNo,
            'registrations_count' => $registrations->count(),
            'updated_status' => $registrations->pluck('payment_status')->toArray(),
            'callback_response' => json_decode($response->getContent(), true),
        ]);
        
    })->name('test.trigger.callback');
    
    // ✅ View waiting page untuk testing
    Route::get('/test/waiting/{billNo}', function ($billNo) {
        $registration = \App\Models\Registration::where('bill_no', $billNo)->first();
        
        if (!$registration) {
            return response()->json(['error' => 'Not found'], 404);
        }
        
        return redirect()->route('payment.waiting', $registration->id);
    })->name('test.waiting');
}

/*
|--------------------------------------------------------------------------
| ❌ HAPUS route lama yang duplikat ini
|--------------------------------------------------------------------------
*/
// Route::get('/payment/faspay/return', [PaymentController::class, 'return'])->name('payment.faspay.return');
// ↑ SUDAH ADA DI ATAS dengan nama returnFromFaspay()

/*
|--------------------------------------------------------------------------
| Player Scoring
|--------------------------------------------------------------------------
*/
Route::prefix('player')->name('player.')->group(function () {
    Route::get('/login', [PlayerScoringController::class, 'showLogin'])->name('login');
    Route::post('/authenticate', [PlayerScoringController::class, 'authenticate'])->name('authenticate');
    
    // ✅ ROUTES MULTI-PLAYER (sesuaikan nama)
    Route::post('/add-to-session', [PlayerScoringController::class, 'addPlayer'])->name('add');
    Route::post('/switch', [PlayerScoringController::class, 'switchPlayer'])->name('switch');
    Route::post('/remove-from-session', [PlayerScoringController::class, 'removePlayer'])->name('remove');
    Route::get('/session-players', [PlayerScoringController::class, 'getSessionPlayers'])->name('sessionPlayers');
    
    Route::get('/profile', [PlayerScoringController::class, 'showProfile'])->name('profile');
    Route::get('/scoring', [PlayerScoringController::class, 'index'])->name('scoring');
    Route::get('/history', [PlayerScoringController::class, 'showHistory'])->name('history');
    Route::get('/score/detail', [PlayerScoringController::class, 'getScoreDetail'])->name('score.detail');
    Route::post('/score/save-to-history', [PlayerScoringController::class, 'saveToHistory'])->name('score.saveToHistory');
    Route::post('/logout', [PlayerScoringController::class, 'logout'])->name('logout');
    
    Route::get('/leaderboard', [LeaderboardController::class, 'index'])->name('leaderboard');
});

/*
|--------------------------------------------------------------------------
| ✅ Public Leaderboard (accessible without login)
|--------------------------------------------------------------------------
*/
Route::get('/leaderboard', [LeaderboardController::class, 'index'])->name('leaderboard');
<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Faspay Mode (Sandbox vs Production)
    |--------------------------------------------------------------------------
    | Gunakan FASPAY_IS_PRODUCTION=true di .env untuk mode live.
    */
    'is_production' => (bool) env('FASPAY_IS_PRODUCTION', false),

    /*
    |--------------------------------------------------------------------------
    | Merchant Credentials
    |--------------------------------------------------------------------------
    */
    'merchant_id'   => env('FASPAY_MERCHANT_ID', ''),
    'merchant_name' => env('FASPAY_MERCHANT_NAME', 'PT AHD Membangun Bersama'),
    'user_id'       => env('FASPAY_USER_ID', ''),
    'password'      => env('FASPAY_PASSWORD', ''),

    /*
    |--------------------------------------------------------------------------
    | API Endpoints (Faspay Xpress v4)
    |--------------------------------------------------------------------------
    | Otomatis pakai sandbox/production sesuai environment.
    */
    'base_url' => env('FASPAY_IS_PRODUCTION', true)
        ? 'https://xpress.faspay.co.id/v4/post'          // Production endpoint
        : 'https://xpress-sandbox.faspay.co.id/v4/post', // Sandbox endpoint

    /*
    |--------------------------------------------------------------------------
    | Callback URLs (Wajib didaftarkan di dashboard Faspay)
    |--------------------------------------------------------------------------
    | notify_url = menerima notifikasi status pembayaran (server-to-server)
    | return_url = halaman user kembali setelah transaksi (user redirect)
    */
    //'notify_url' => rtrim(env('APP_URL', ''), '/') . '/payment/faspay/callback',
    
    // ✅ UPDATED - Return URL untuk redirect setelah bayar
    //'return_url' => env('FASPAY_RETURN_URL', rtrim(env('APP_URL', ''), '/') . '/payment/faspay/return'),
    //'return_url' => rtrim(env('APP_URL', ''), '/') . '/payment/faspay/return',
    'notify_url' => env('FASPAY_CALLBACK_URL', rtrim(env('APP_URL', ''), '/') . '/api/payment/faspay/callback'),
    'return_url' => env('FASPAY_RETURN_URL', rtrim(env('APP_URL', ''), '/') . '/payment/faspay/return'),
    /*
    |--------------------------------------------------------------------------
    | Payment Settings
    |--------------------------------------------------------------------------
    */
    'payment_timeout'       => (int) env('FASPAY_PAYMENT_TIMEOUT', 60), // menit
    'currency'              => 'IDR',
    'price_per_participant' => (int) env('ARCHERY_PRICE_PER_PARTICIPANT', 150000),

    /*
    |--------------------------------------------------------------------------
    | Available Payment Channels (untuk label UI frontend)
    |--------------------------------------------------------------------------
    */
    'channels' => [
        '402' => ['code' => '402', 'name' => 'BRI Virtual Account',     'icon' => 'bank-bri'],
        '403' => ['code' => '403', 'name' => 'BNI Virtual Account',     'icon' => 'bank-bni'],
        '401' => ['code' => '401', 'name' => 'Mandiri Virtual Account', 'icon' => 'bank-mandiri'],
        '408' => ['code' => '408', 'name' => 'Permata Virtual Account', 'icon' => 'bank-permata'],
        '701' => ['code' => '701', 'name' => 'QRIS',                    'icon' => 'qris'],
    ],

    /*
    |--------------------------------------------------------------------------
    | Developer Mode (untuk testing lokal)
    |--------------------------------------------------------------------------
    */
    'dev_mode' => [
        'enabled'        => env('APP_ENV') === 'local',
        'auto_approve'   => false,
        'simulate_delay' => 0,
    ],
];
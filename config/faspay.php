<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Faspay Mode
    |--------------------------------------------------------------------------
    */
    'is_production' => (bool) env('FASPAY_IS_PRODUCTION', false),

    /*
    |--------------------------------------------------------------------------
    | Merchant Credentials
    |--------------------------------------------------------------------------
    */
    'merchant_id'   => env('FASPAY_MERCHANT_ID', ''),
    'merchant_name' => env('FASPAY_MERCHANT_NAME', 'Merchant'),
    'user_id'       => env('FASPAY_USER_ID', ''),
    'password'      => env('FASPAY_PASSWORD', ''),

    /*
    |--------------------------------------------------------------------------
    | API Endpoints (Xpress v4)
    |--------------------------------------------------------------------------
    */
    'base_url' => env('FASPAY_IS_PRODUCTION', false)
        ? 'https://xpress.faspay.co.id/v4/post'
        : 'https://xpress-sandbox.faspay.co.id/v4/post',

    /*
    |--------------------------------------------------------------------------
    | Callback URLs (informasi untuk diset di sisi Faspay)
    |--------------------------------------------------------------------------
    */
    'notification_url' => rtrim(env('APP_URL'), '/') . '/payment/faspay/callback',
    // Return URL opsional per transaksi; bila tidak dikirim, gunakan yg diset di dashboard Faspay
    'return_url'       => rtrim(env('APP_URL'), '/') . '/payment/checkout',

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
    | Available Payment Channels (untuk label UI lokal jika diperlukan)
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
    | Dev Simulator Switch (tidak dipakai untuk Xpress v4)
    |--------------------------------------------------------------------------
    */
    'dev_mode' => [
        'enabled'        => false,
        'auto_approve'   => false,
        'simulate_delay' => 0,
    ],
];

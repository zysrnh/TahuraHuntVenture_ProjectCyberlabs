<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken as Middleware;

class VerifyCsrfToken extends Middleware
{
    /**
     * The URIs that should be excluded from CSRF verification.
     *
     * @var array<int, string>
     */
    protected $addHttpCookie = false;

protected $except = [
    '/payment/faspay/callback',
    '/payment/callback',
    'payment/faspay/callback',
    'payment/callback',
    'payment/process',


    'payment/check-voucher',


    'form/prepare-checkout',
    
];

}

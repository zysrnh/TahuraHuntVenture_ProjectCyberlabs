<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Carbon\Carbon;

class FaspayService
{
    protected array $config;

    public function __construct()
    {
        $this->config = config('faspay');
    }

    /**
     * Create payment via Faspay Xpress v4 (sandbox/prod sesuai env)
     */
    public function createPayment(string $orderId, int $amount, array $customerData, array $items): array
    {
        // Bangun payload Xpress v4
        $billNo      = $this->generateBillNo();
        $billTotal   = $amount;
        $billDate    = Carbon::now();
        $billExpired = Carbon::now()->addMinutes($this->config['payment_timeout']);

        $payload = [
            // Wajib
            'merchant_id'  => $this->config['merchant_id'],
            'bill_no'      => $billNo,
            'bill_date'    => $billDate->format('Y-m-d H:i:s'),
            'bill_expired' => $billExpired->format('Y-m-d H:i:s'),
            'bill_desc'    => 'Pembayaran Registrasi Tahura Archery Huntventure',
            'bill_currency'=> $this->config['currency'],
            'bill_gross'   => (string) $billTotal,
            'bill_miscfee' => '0',
            'bill_total'   => (string) $billTotal,

            // Customer
            'cust_no'   => (string) ($customerData['phone'] ?? '0'),
            'cust_name' => (string) ($customerData['name'] ?? 'Customer'),
            'msisdn'    => (string) ($customerData['phone'] ?? ''),
            'email'     => (string) ($customerData['email'] ?? ''),
            'cust_phone' => (string) ($customerData['phone'] ?? ''),

            // Opsional: referensi internal
            'bill_reff' => $orderId,

            // Return URL (landing page setelah bayar) – bisa juga diatur di dashboard Faspay
            'return_url' => $this->config['return_url'],

            // Items (array of objects)
            'item' => array_map(function ($it, $i) {
                return [
                    'product' => $it['name']    ?? ('Item ' . ($i + 1)),
                    'qty'     => (string)($it['quantity'] ?? 1),
                    'amount'  => (string)($it['price']    ?? 0),
                ];
            }, $items, array_keys($items)),
        ];

        // Signature create: sha1(md5(user_id + password + bill_no + bill_total))
        $payload['signature'] = $this->signCreate($billNo, (string) $billTotal);

        Log::info('📤 FASPAY XPRESS CREATE (payload)', ['payload' => $payload]);

        $resp = Http::timeout(45)
            ->asJson()
            ->post($this->config['base_url'], $payload);

        if (!$resp->ok()) {
            Log::error('❌ Faspay HTTP error', ['status' => $resp->status(), 'body' => $resp->body()]);
            throw new \Exception('Faspay HTTP Error: ' . $resp->status());
        }

        $result = $resp->json();
        Log::info('📥 FASPAY XPRESS RESPONSE', ['result' => $result]);

        if (!isset($result['response_code']) || $result['response_code'] !== '00') {
            throw new \Exception('Faspay Error: ' . ($result['response_desc'] ?? 'Unknown'));
        }

        // Ambil trx_id & redirect_url dari response
        $trxId       = $result['trx_id']       ?? null;
        $redirectUrl = $result['redirect_url'] ?? null;

        return [
            'success'        => true,
            'trx_id'         => $trxId,
            'bill_no'        => $billNo,
            'order_id'       => $orderId,
            'amount'         => $billTotal,
            'expired_at'     => $billExpired,
            'redirect_url'   => $redirectUrl,
            // Supaya UI yang lama tetap bisa jalan: kirim 1 “channel” yang berisi redirect resmi
            'payment_channels' => [[
                'channel_code' => 'XPRS',
                'channel_name' => $this->config['is_production']
                    ? 'Faspay Xpress (Production)'
                    : 'Faspay Xpress (Sandbox)',
                'payment_url'  => $redirectUrl,
            ]],
            'is_development' => false,
        ];
    }

    /**
     * Signature untuk CREATE: sha1(md5(user_id + password + bill_no + bill_total))
     */
    protected function signCreate(string $billNo, string $billTotal): string
    {
        $raw = $this->config['user_id'] . $this->config['password'] . $billNo . $billTotal;
        return sha1(md5($raw));
    }

    /**
     * Verifikasi signature NOTIFY/RETURN:
     * sha1(md5(user_id + password + bill_no + payment_status_code))
     */
    public function verifySignature(array $data): bool
    {
        // Ambil fields aman
        $billNo = (string) ($data['bill_no'] ?? '');
        $code   = (string) ($data['payment_status_code'] ?? $data['payment_status'] ?? '');

        if ($billNo === '' || $code === '') {
            Log::warning('⚠️ verifySignature: field kurang', compact('billNo', 'code'));
            return false;
        }

        $calc = sha1(md5($this->config['user_id'] . $this->config['password'] . $billNo . $code));
        $req  = (string) ($data['signature'] ?? '');

        $ok = hash_equals($calc, $req);
        if (!$ok) {
            Log::warning('⚠️ Signature mismatch', ['calc' => $calc, 'req' => $req]);
        }
        return $ok;
    }

    /**
     * Generate Bill Number
     */
    protected function generateBillNo(): string
    {
        return 'ARCHERY' . date('YmdHis') . rand(1000, 9999);
    }

    /**
     * Check payment status (tidak tersedia publik untuk Xpress; gunakan callback)
     */
    public function checkPaymentStatus(string $trxId): array
    {
        return [
            'success' => false,
            'message' => 'Status check via API tidak tersedia; gunakan callback/notify.',
        ];
    }

    /**
     * Utilities
     */
    public function getAvailableChannels(): array
    {
        return $this->config['channels'];
    }

    public function formatAmount(int $amount): string
    {
        return 'Rp ' . number_format($amount, 0, ',', '.');
    }
}

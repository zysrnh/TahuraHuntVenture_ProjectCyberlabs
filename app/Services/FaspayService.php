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
     * ✅ Membuat transaksi baru ke Faspay Xpress v4
     */
    public function createPayment(string $orderId, int $amount, array $customerData, array $items): array
    {
        $billNo      = $this->generateBillNo();
        $billTotal   = $amount;
        $billDate    = Carbon::now();
        $billExpired = Carbon::now()->addMinutes($this->config['payment_timeout']);

        $payload = [
            'merchant_id'   => $this->config['merchant_id'],
            'bill_no'       => $billNo,
            'bill_date'     => $billDate->format('Y-m-d H:i:s'),
            'bill_expired'  => $billExpired->format('Y-m-d H:i:s'),
            'bill_desc'     => 'Pembayaran Registrasi Tahura Archery Huntventure',
            'bill_currency' => $this->config['currency'],
            'bill_gross'    => (string) $billTotal,
            'bill_miscfee'  => '0',
            'bill_total'    => (string) $billTotal,

            // ✅ Customer
            'cust_no'    => (string) ($customerData['phone'] ?? '0'),
            'cust_name'  => (string) ($customerData['name'] ?? 'Customer'),
            'msisdn'     => (string) ($customerData['phone'] ?? ''),
            'email'      => (string) ($customerData['email'] ?? ''),
            'cust_phone' => (string) ($customerData['phone'] ?? ''),

            'bill_reff'  => $orderId,
            
            // ✅ Return URL (redirect user setelah bayar)
            'return_url' => $this->config['return_url'] ?? route('payment.faspay.return'),

            // ✅ Item detail
            'item' => array_map(function ($it, $i) {
                return [
                    'product' => $it['name']    ?? ('Item ' . ($i + 1)),
                    'qty'     => (string)($it['quantity'] ?? 1),
                    'amount'  => (string)($it['price'] ?? 0),
                ];
            }, $items, array_keys($items)),
        ];

        // ✅ Signature format: sha1(md5(user_id + password + bill_no + bill_total))
        $payload['signature'] = $this->signCreate($billNo, (string) $billTotal);

        Log::info('📤 FASPAY XPRESS CREATE (payload)', [
            'payload' => $payload,
            'return_url_used' => $payload['return_url'],
        ]);

        try {
            $resp = Http::timeout(45)
                ->asJson()
                ->post($this->config['base_url'], $payload);

            Log::info('📥 RAW FASPAY HTTP RESPONSE', [
                'status' => $resp->status(),
                'body'   => $resp->body(),
            ]);

            if (!$resp->ok()) {
                throw new \Exception('Faspay HTTP Error: ' . $resp->status());
            }

            $result = $resp->json() ?? [];
            Log::info('📥 FASPAY XPRESS PARSED RESPONSE', ['result' => $result]);

            if (!isset($result['response_code']) || $result['response_code'] !== '00') {
                $msg = $result['response_desc'] ?? 'Unknown error';
                throw new \Exception('Faspay Error: ' . $msg);
            }

            // ✅ FIX: Generate trx_id fallback kalau Faspay gak return
            $trxId = $result['trx_id'] ?? null;
            
            // Kalau sandbox gak return trx_id, generate sendiri
            if (empty($trxId)) {
                $trxId = 'TEMP_' . $billNo;
                Log::warning('⚠️ Faspay tidak return trx_id, menggunakan temporary ID', [
                    'bill_no' => $billNo,
                    'temp_trx_id' => $trxId,
                ]);
            }

            return [
                'success'          => true,
                'trx_id'           => $trxId,
                'bill_no'          => $billNo,
                'order_id'         => $orderId,
                'amount'           => $billTotal,
                'expired_at'       => $billExpired,
                'redirect_url'     => $result['redirect_url'] ?? null,
                'payment_channels' => [[
                    'channel_code' => 'XPRS',
                    'channel_name' => $this->config['is_production']
                        ? 'Faspay Xpress (Production)'
                        : 'Faspay Xpress (Sandbox)',
                    'payment_url'  => $result['redirect_url'] ?? null,
                ]],
                'is_development'   => !$this->config['is_production'],
            ];

        } catch (\Throwable $e) {
            Log::error('💥 Faspay Exception', [
                'message' => $e->getMessage(),
                'trace'   => $e->getTraceAsString(),
            ]);
            return [
                'success' => false,
                'error'   => $e->getMessage(),
            ];
        }
    }

    /**
     * ✅ Signature untuk createPayment()
     */
    protected function signCreate(string $billNo, string $billTotal): string
    {
        $raw = $this->config['user_id'] . $this->config['password'] . $billNo . $billTotal;
        $signature = sha1(md5($raw));

        Log::debug('🧾 Generated Signature (Create)', [
            'raw' => $raw,
            'signature' => $signature,
        ]);

        return $signature;
    }

    /**
     * ✅ Verifikasi signature pada callback
     */
    public function verifySignature(array $data): bool
    {
        $billNo = (string) ($data['bill_no'] ?? '');
        $status = (string) ($data['payment_status_code'] ?? $data['payment_status'] ?? '');
        $requestSignature = (string) ($data['signature'] ?? '');

        if ($billNo === '' || $status === '' || $requestSignature === '') {
            Log::warning('⚠️ verifySignature: field kosong', compact('billNo', 'status', 'requestSignature'));
            return false;
        }

        // ✅ Formula callback: sha1(md5(user_id + password + bill_no + payment_status_code))
        $calculated = sha1(md5(
            $this->config['user_id'] .
            $this->config['password'] .
            $billNo .
            $status
        ));

        $valid = hash_equals($calculated, $requestSignature);

        if (!$valid) {
            Log::warning('⚠️ Signature mismatch', [
                'expected' => $calculated,
                'received' => $requestSignature,
                'bill_no'  => $billNo,
                'status'   => $status,
            ]);
        } else {
            Log::info('✅ Signature verified', ['bill_no' => $billNo, 'status' => $status]);
        }

        return $valid;
    }

    /**
     * ✅ Generate bill number unik
     */
    protected function generateBillNo(): string
    {
        return 'ARCHERY' . date('YmdHis') . rand(1000, 9999);
    }

    /**
     * (Opsional) Check status manual — tidak wajib di Xpress
     */
    public function checkPaymentStatus(string $trxId): array
    {
        return [
            'success' => false,
            'message' => 'Status check via API tidak tersedia; gunakan callback Faspay.',
        ];
    }

    /**
     * ✅ Ambil daftar channel pembayaran dari config
     */
    public function getAvailableChannels(): array
    {
        return $this->config['channels'] ?? [];
    }

    /**
     * ✅ Format rupiah
     */
    public function formatAmount(int $amount): string
    {
        return 'Rp ' . number_format($amount, 0, ',', '.');
    }
}
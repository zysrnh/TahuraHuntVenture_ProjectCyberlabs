<?php

namespace App\Http\Controllers;

use App\Jobs\SendQrToWhatsapp;
use App\Models\Registration;
use App\Services\FaspayService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Carbon\Carbon;

class PaymentController extends Controller
{
    protected $faspayService;

    public function __construct(FaspayService $faspayService)
    {
        $this->faspayService = $faspayService;
    }

    /**
     * ✅ Helper: Dapatkan harga sesuai periode early bird
     */
    protected function getCurrentPrice()
    {
        $now = Carbon::now();
        $earlyBirdEnd = Carbon::parse('2025-11-08 23:59:59');
        
        if ($now->lte($earlyBirdEnd)) {
            return 350000;
        }
        
        return 380000;
    }

    /**
     * ✅ Helper: Validasi voucher code
     */
    protected function validateVoucher($code)
    {
        $vouchers = [
            'P30K' => [
                'discount' => 30000,
                'description' => 'Potongan Rp 30.000',
                'active' => true,
            ],
        ];

        $code = strtoupper(trim($code));

        if (empty($code)) {
            return [
                'valid' => false,
                'discount' => 0,
                'message' => 'Kode voucher tidak boleh kosong'
            ];
        }

        if (!isset($vouchers[$code])) {
            return [
                'valid' => false,
                'discount' => 0,
                'message' => 'Kode voucher tidak valid'
            ];
        }

        $voucher = $vouchers[$code];

        if (!$voucher['active']) {
            return [
                'valid' => false,
                'discount' => 0,
                'message' => 'Voucher sudah tidak aktif'
            ];
        }

        return [
            'valid' => true,
            'discount' => $voucher['discount'],
            'message' => $voucher['description']
        ];
    }

    /**
     * ✅ API untuk cek voucher dari frontend
     */
    public function checkVoucher(Request $request)
    {
        try {
            $code = $request->input('code');
            $result = $this->validateVoucher($code);

            Log::info('🎟 VOUCHER CHECK', [
                'code' => $code,
                'valid' => $result['valid'],
                'discount' => $result['discount'],
            ]);

            return response()->json($result);

        } catch (\Exception $e) {
            Log::error('❌ VOUCHER CHECK FAILED', [
                'error' => $e->getMessage(),
            ]);

            return response()->json([
                'valid' => false,
                'discount' => 0,
                'message' => 'Terjadi kesalahan saat validasi voucher'
            ], 500);
        }
    }

    /**
     * ✅ 1. CHECKOUT PAGE - Belum kirim ke Faspay, simpan session dulu
     */
    public function checkout(Request $request)
    {
        try {
            $orderId = session('checkout_order_id');
            $registrationType = session('checkout_registration_type');
            $totalParticipants = session('checkout_total_participants');
            $registrationIds = session('checkout_registration_ids');

            if (!$orderId || !$registrationIds) {
                return redirect()->route('form.show_form')
                    ->with('error', 'Sesi checkout telah berakhir. Silakan isi form kembali.');
            }

            $registrations = Registration::whereIn('id', $registrationIds)->get();
            
            if ($registrations->isEmpty()) {
                return redirect()->route('form.show_form')
                    ->with('error', 'Data registrasi tidak ditemukan.');
            }

            $pricePerParticipant = $this->getCurrentPrice();
            $amount = $pricePerParticipant * $totalParticipants;
            $isEarlyBird = $pricePerParticipant === 350000;

            $participants = [];
            foreach ($registrations as $idx => $reg) {
                $participants[] = [
                    'name' => $reg->name,
                    'phone' => $reg->phone,
                    'club' => $reg->club,
                    'gender' => $reg->gender,
                ];
            }

            $firstReg = $registrations->first();

            // ✅ SIMPAN KE SESSION (belum create payment)
            session([
                'checkout_order_id' => $orderId,
                'checkout_registration_ids' => $registrationIds,
                'checkout_amount' => $amount,
                'checkout_price_per_participant' => $pricePerParticipant,
                'checkout_customer_data' => [
                    'name' => $firstReg->name,
                    'phone' => $firstReg->phone,
                    'email' => $firstReg->email ?? 'test@dummy.email',
                ],
            ]);

            Log::info('✅ CHECKOUT PAGE READY', [
                'order_id' => $orderId,
                'amount' => $amount,
                'is_early_bird' => $isEarlyBird,
            ]);

            $paymentChannels = [
                [
                    'channel_code' => 'XPRS',
                    'channel_name' => 'Faspay Xpress',
                ],
            ];

            return Inertia::render('Payment/Checkout', [
                'orderId' => $orderId,
                'trxId' => null,
                'billNo' => null,
                'amount' => $amount,
                'pricePerParticipant' => $pricePerParticipant,
                'isEarlyBird' => $isEarlyBird,
                'earlyBirdEndDate' => '2025-11-08',
                'registrationType' => $registrationType,
                'totalParticipants' => $totalParticipants,
                'participants' => $participants,
                'itemDetails' => [],
                'paymentChannels' => $paymentChannels,
                'expiredAt' => now()->addMinutes(60)->format('Y-m-d H:i:s'),
                'isDevelopment' => config('app.env') === 'local',
                'checkVoucherUrl' => route('payment.check_voucher'),
            ]);
        } catch (\Exception $e) {
            Log::error('❌ CHECKOUT PAGE FAILED', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return redirect()->route('form.show_form')
                ->with('error', 'Gagal membuka halaman pembayaran: ' . $e->getMessage());
        }
    }

    /**
     * ✅ 2. PROCESS PAYMENT - Apply voucher, lalu kirim ke Faspay
     */
    public function processPayment(Request $request)
    {
        try {
            $orderId = $request->input('order_id');
            $paymentChannel = $request->input('payment_channel');
            $voucherCode = $request->input('voucher_code');
            $voucherDiscount = (int) $request->input('voucher_discount', 0);

            Log::info('💳 PROCESS PAYMENT START', [
                'order_id' => $orderId,
                'channel' => $paymentChannel,
                'voucher_code' => $voucherCode,
                'voucher_discount' => $voucherDiscount,
            ]);

            if (!$orderId || !$paymentChannel) {
                throw new \Exception('Data pembayaran tidak lengkap.');
            }

            // ✅ Validasi voucher di backend
            $finalDiscount = 0;
            $finalVoucherCode = null;
            
            if (!empty($voucherCode)) {
                $voucherCheck = $this->validateVoucher($voucherCode);
                if ($voucherCheck['valid']) {
                    $finalDiscount = $voucherCheck['discount'];
                    $finalVoucherCode = strtoupper($voucherCode);
                    
                    Log::info('✅ VOUCHER VALIDATED', [
                        'code' => $finalVoucherCode,
                        'discount' => $finalDiscount,
                    ]);
                }
            }

            // ✅ GET SESSION DATA
            $registrationIds = session('checkout_registration_ids');
            $originalAmount = session('checkout_amount');
            $pricePerParticipant = session('checkout_price_per_participant');
            $customerData = session('checkout_customer_data');

            if (!$registrationIds || !$originalAmount) {
                throw new \Exception('Data session tidak lengkap. Silakan mulai dari awal.');
            }

            $registrations = Registration::whereIn('id', $registrationIds)->get();
            
            if ($registrations->isEmpty()) {
                throw new \Exception('Data registrasi tidak ditemukan.');
            }

            // ✅ HITUNG FINAL AMOUNT (setelah voucher)
            $finalAmount = max(0, $originalAmount - $finalDiscount);

            Log::info('💰 AMOUNT CALCULATION', [
                'original_amount' => $originalAmount,
                'voucher_discount' => $finalDiscount,
                'final_amount' => $finalAmount,
            ]);

            // ✅ BCA MANUAL - Redirect ke halaman manual
            if ($paymentChannel === 'BCA_MANUAL') {
                // Update database dulu
                Registration::whereIn('id', $registrationIds)->update([
                    'payment_channel' => $paymentChannel,
                    'voucher_code' => $finalVoucherCode,
                    'voucher_discount' => $finalDiscount,
                ]);

                return redirect()->route('payment.manual_bca', [
                    'order_id' => $orderId,
                    'amount' => $finalAmount,
                    'price_per_participant' => $pricePerParticipant,
                    'registration_type' => session('checkout_registration_type'),
                    'total_participants' => count($registrationIds),
                    'participants' => json_encode($registrations->map(fn($r) => [
                        'name' => $r->name,
                        'phone' => $r->phone,
                        'club' => $r->club,
                        'gender' => $r->gender,
                    ])->toArray()),
                    'expired_at' => now()->addMinutes(60)->format('Y-m-d H:i:s'),
                    'voucher_discount' => $finalDiscount,
                    'voucher_code' => $finalVoucherCode,
                ]);
            }

            // ✅ Format item details
            $itemDetails = [];
            foreach ($registrations as $idx => $reg) {
                $itemDetails[] = [
                    'name' => "Peserta " . ($idx + 1) . ": {$reg->name}",
                    'price' => $finalAmount / count($registrations),
                    'quantity' => 1,
                ];
            }

            // ✅ KIRIM KE FASPAY DENGAN FINAL AMOUNT
            $paymentData = $this->faspayService->createPayment(
                $orderId, 
                $finalAmount,  // ✅ SUDAH DIKURANGI VOUCHER
                $customerData, 
                $itemDetails
            );

            if (empty($paymentData) || !$paymentData['success']) {
                throw new \Exception('Gagal membuat transaksi ke Faspay.');
            }

            $billNo = $paymentData['bill_no'] ?? null;
            $trxId = $paymentData['trx_id'] ?? null;
            $redirectUrl = $paymentData['redirect_url'] ?? null;

            // ✅ UPDATE DATABASE
            Registration::whereIn('id', $registrationIds)->update([
                'bill_no' => $billNo,
                'trx_id' => $trxId,
                'amount' => $pricePerParticipant,
                'payment_channel' => $paymentChannel,
                'voucher_code' => $finalVoucherCode,
                'voucher_discount' => $finalDiscount,
            ]);

            Log::info('✅ REDIRECTING TO FASPAY', [
                'order_id' => $orderId,
                'bill_no' => $billNo,
                'final_amount_sent_to_faspay' => $finalAmount,
                'redirect_url' => $redirectUrl,
            ]);

            if (!$redirectUrl) {
                throw new \Exception('URL pembayaran tidak ditemukan.');
            }

            return redirect()->away($redirectUrl);

        } catch (\Exception $e) {
            Log::error('❌ PAYMENT PROCESS FAILED', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return back()->withErrors(['error' => 'Gagal memproses pembayaran: ' . $e->getMessage()]);
        }
    }

    /**
     * ✅ 3. RETURN FROM FASPAY
     */
    public function returnFromFaspay(Request $request)
    {
        try {
            Log::info('🔙 RETURN FROM FASPAY', [
                'all_params' => $request->all(),
                'query_string' => $request->getQueryString(),
            ]);
            
            $billNo = $request->input('bill_no') ?? $request->input('billNo');
            $trxId = $request->input('trx_id') ?? $request->input('trxId');
            $statusCode = $request->input('payment_status_code') ?? $request->input('status_code');
            
            if (!$billNo && !$trxId) {
                Log::error('❌ NO BILL_NO OR TRX_ID IN RETURN');
                return redirect()->route('form.show_form')
                    ->with('error', 'Sesi pembayaran tidak ditemukan. Silakan registrasi ulang.');
            }
            
            $query = Registration::query();
            if ($billNo) {
                $query->where('bill_no', $billNo);
            } else {
                $query->where('trx_id', $trxId);
            }
            
            $registration = $query->first();
            
            if (!$registration) {
                Log::error('❌ REGISTRATION NOT FOUND', [
                    'bill_no' => $billNo,
                    'trx_id' => $trxId,
                ]);
                return redirect()->route('form.show_form')
                    ->with('error', 'Data registrasi tidak ditemukan. Silakan registrasi ulang.');
            }
            
            Log::info('✅ REGISTRATION FOUND ON RETURN', [
                'id' => $registration->id,
                'order_id' => $registration->order_id,
                'payment_status' => $registration->payment_status,
            ]);
            
            if ($registration->payment_status === 'paid') {
                Log::info('✅ PAYMENT ALREADY PAID - REDIRECT TO SUCCESS');
                
                $allRegistrations = Registration::where('order_id', $registration->order_id)
                    ->orderBy('id')
                    ->get();
                
                return Inertia::render('Payment/Success', [
                    'registration' => $registration,
                    'allRegistrations' => $allRegistrations,
                    'totalParticipants' => $allRegistrations->count(),
                ]);
                
            } else {
                Log::info('⚠ PAYMENT NOT COMPLETED - REDIRECT TO WAITING', [
                    'current_status' => $registration->payment_status,
                ]);
                
                return redirect()->route('payment.waiting', $registration->id)
                    ->with('warning', 'Pembayaran belum selesai. Silakan selesaikan pembayaran Anda.');
            }
            
        } catch (\Exception $e) {
            Log::error('❌ RETURN FROM FASPAY ERROR', [
                'message' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            
            return redirect()->route('form.show_form')
                ->with('error', 'Terjadi kesalahan. Silakan coba lagi.');
        }
    }

    /**
     * ✅ 4. CALLBACK FROM FASPAY
     */
    public function callback(Request $request)
    {
        try {
            Log::info('🔔 === FASPAY CALLBACK START ===');
            Log::info('Method: ' . $request->method());
            Log::info('All Input: ', $request->all());
            Log::info('🔔 === END RAW DATA ===');

            $data = $request->all();

            $trxId       = $data['trx_id']       ?? $data['trxId']       ?? $data['transaction_id'] ?? '';
            $billNo      = $data['bill_no']      ?? $data['billNo']      ?? $data['bill_number']    ?? '';
            $merchantId  = $data['merchant_id']  ?? config('services.faspay.merchant_id');
            $merchant    = $data['merchant']     ?? config('app.name');

            if (empty($data)) {
                Log::warning('⚠ EMPTY CALLBACK PAYLOAD');
                return response()->json($this->buildFaspayResponse([
                    'trx_id'        => $trxId,
                    'merchant_id'   => $merchantId,
                    'merchant'      => $merchant,
                    'bill_no'       => $billNo,
                    'response_code' => '01',
                    'response_desc' => 'Empty Payload',
                ]), 200);
            }

            if (config('app.env') !== 'local' && method_exists($this->faspayService, 'verifySignature')) {
                if (!$this->faspayService->verifySignature($data)) {
                    Log::warning('⚠ INVALID SIGNATURE', $data);
                    return response()->json($this->buildFaspayResponse([
                        'trx_id'        => $trxId,
                        'merchant_id'   => $merchantId,
                        'merchant'      => $merchant,
                        'bill_no'       => $billNo,
                        'response_code' => '01',
                        'response_desc' => 'Invalid Signature',
                    ]), 200);
                }
            }

            $statusCode     = $data['payment_status_code'] ?? $data['status_code'] ?? '';
            $paymentChannel = $data['payment_channel']     ?? $data['channel']     ?? null;

            Log::info('🔍 EXTRACTED DATA', [
                'bill_no'         => $billNo,
                'trx_id'          => $trxId,
                'status_code'     => $statusCode,
                'payment_channel' => $paymentChannel,
            ]);

            if (empty($billNo)) {
                Log::error('❌ BILL_NO KOSONG!');
                return response()->json($this->buildFaspayResponse([
                    'trx_id'        => $trxId,
                    'merchant_id'   => $merchantId,
                    'merchant'      => $merchant,
                    'bill_no'       => $billNo,
                    'response_code' => '01',
                    'response_desc' => 'bill_no required',
                ]), 200);
            }

            $registrations = Registration::where('bill_no', $billNo)->get();
            if ($registrations->isEmpty()) {
                Log::warning('⚠ BILL NOT FOUND', ['bill_no' => $billNo]);
                return response()->json($this->buildFaspayResponse([
                    'trx_id'        => $trxId,
                    'merchant_id'   => $merchantId,
                    'merchant'      => $merchant,
                    'bill_no'       => $billNo,
                    'response_code' => '01',
                    'response_desc' => 'Registration Not Found',
                ]), 200);
            }

            Log::info('✅ REGISTRATIONS FOUND', [
                'count' => $registrations->count(),
                'ids' => $registrations->pluck('id')->toArray(),
            ]);

            $newStatus = $this->mapFaspayStatus($statusCode);

            $updatedCount = 0;
            $waQueuedCount = 0;

            foreach ($registrations as $reg) {
                $updateData = [
                    'payment_status' => $newStatus,
                    'paid_at' => $newStatus === 'paid' ? now() : null,
                ];

                if (!empty($trxId)) {
                    $updateData['trx_id'] = $trxId;
                }

                if (!empty($paymentChannel)) {
                    $updateData['payment_channel'] = $paymentChannel;
                }

                $updated = $reg->update($updateData);
                if ($updated) {
                    $updatedCount++;
                    Log::info('✅ REGISTRATION UPDATED', [
                        'id' => $reg->id,
                        'name' => $reg->name,
                        'new_status' => $newStatus,
                    ]);
                }

                if ($newStatus === 'paid') {
                    try {
                        SendQrToWhatsapp::dispatch($reg)->delay(now()->addSeconds(3));
                        $waQueuedCount++;
                        Log::info('✅ WA QUEUED', [
                            'id' => $reg->id,
                            'name' => $reg->name,
                        ]);
                    } catch (\Exception $e) {
                        Log::error('❌ WA QUEUE FAILED', [
                            'id' => $reg->id,
                            'error' => $e->getMessage(),
                        ]);
                    }
                }
            }

            Log::info('✅ CALLBACK PROCESSED', [
                'bill_no' => $billNo,
                'status' => $newStatus,
                'updated' => $updatedCount,
                'wa_queued' => $waQueuedCount,
            ]);

            return response()->json($this->buildFaspayResponse([
                'trx_id'        => $trxId,
                'merchant_id'   => $merchantId,
                'merchant'      => $merchant,
                'bill_no'       => $billNo,
                'response_code' => '00',
                'response_desc' => 'Success',
            ]), 200);

        } catch (\Exception $e) {
            Log::error('❌ CALLBACK EXCEPTION', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            $data = $request->all();
            $trxId      = $data['trx_id']      ?? '';
            $billNo     = $data['bill_no']     ?? '';
            $merchantId = $data['merchant_id'] ?? config('services.faspay.merchant_id');
            $merchant   = $data['merchant']    ?? config('app.name');

            return response()->json($this->buildFaspayResponse([
                'trx_id'        => $trxId,
                'merchant_id'   => $merchantId,
                'merchant'      => $merchant,
                'bill_no'       => $billNo,
                'response_code' => '01',
                'response_desc' => 'Internal Error',
            ]), 200);
        }
    }

    /**
     * ✅ 5. WAITING PAGE
     */
    public function waiting($registrationId)
    {
        try {
            $registration = Registration::findOrFail($registrationId);
            
            Log::info('📄 WAITING PAGE ACCESSED', [
                'id' => $registrationId,
                'order_id' => $registration->order_id,
                'status' => $registration->payment_status,
            ]);

            if ($registration->payment_status === 'paid') {
                Log::info('✅ ALREADY PAID - AUTO REDIRECT');
                return redirect()->route('payment.success', $registrationId);
            }

            $allRegistrations = Registration::where('order_id', $registration->order_id)
                ->orderBy('id')
                ->get();
            
            $totalAmount = $allRegistrations->sum('amount');
            $voucherDiscount = $registration->voucher_discount ?? 0;
            $voucherCode = $registration->voucher_code;
            
            $totalParticipants = $allRegistrations->count();
            $pricePerParticipant = $registration->amount;

            // ✅ Final amount setelah voucher
            $finalAmount = max(0, $totalAmount - $voucherDiscount);

            Log::info('📊 WAITING PAGE DATA', [
                'total_participants' => $totalParticipants,
                'price_per_participant' => $pricePerParticipant,
                'original_amount' => $totalAmount,
                'voucher_discount' => $voucherDiscount,
                'final_amount' => $finalAmount,
            ]);

            return Inertia::render('Payment/Waiting', [
                'registration' => $registration,
                'allRegistrations' => $allRegistrations,
                'orderId' => $registration->order_id,
                'billNo' => $registration->bill_no,
                'trxId' => $registration->trx_id,
                'amount' => $finalAmount, // ✅ Show final amount
                'originalAmount' => $totalAmount,
                'voucherDiscount' => $voucherDiscount,
                'voucherCode' => $voucherCode,
                'pricePerParticipant' => $pricePerParticipant,
                'totalParticipants' => $totalParticipants,
                'paymentStatus' => $registration->payment_status,
                'checkStatusUrl' => route('payment.check_status', $registrationId),
            ]);

        } catch (\Exception $e) {
            Log::error('❌ WAITING PAGE FAILED', [
                'id' => $registrationId,
                'error' => $e->getMessage(),
            ]);
            
            return redirect()->route('form.show_form')
                ->with('error', 'Data tidak ditemukan.');
        }
    }

    /**
     * ✅ 6. SUCCESS PAGE
     */
    public function success($registrationId)
    {
        try {
            $registration = Registration::findOrFail($registrationId);

            if ($registration->payment_status !== 'paid') {
                return redirect()->route('payment.waiting', $registrationId);
            }

            $allRegistrations = Registration::where('order_id', $registration->order_id)
                ->orderBy('id')
                ->get();

            return Inertia::render('Payment/Success', [
                'registration' => $registration,
                'allRegistrations' => $allRegistrations,
                'totalParticipants' => $allRegistrations->count(),
                'voucherCode' => $registration->voucher_code,
                'voucherDiscount' => $registration->voucher_discount ?? 0,
            ]);
        } catch (\Exception $e) {
            Log::error('❌ SUCCESS PAGE FAILED', [
                'id' => $registrationId,
                'error' => $e->getMessage(),
            ]);
            return redirect()->route('form.show_form')
                ->with('error', 'Data tidak ditemukan.');
        }
    }

    /**
     * ✅ 7. CHECK STATUS API
     */
    public function checkStatus($registrationId)
    {
        try {
            $registration = Registration::findOrFail($registrationId);

            return response()->json([
                'success' => true,
                'payment_status' => $registration->payment_status,
                'order_id' => $registration->order_id,
                'bill_no' => $registration->bill_no,
                'trx_id' => $registration->trx_id,
                'paid_at' => $registration->paid_at,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak ditemukan',
            ], 404);
        }
    }

    /**
     * ✅ Helper: Map Faspay status
     */
    protected function mapFaspayStatus($statusCode)
    {
        $statusMap = [
            '2' => 'paid',
            '7' => 'expired',
            '8' => 'cancelled',
            '9' => 'failed',
        ];
        
        return $statusMap[$statusCode] ?? 'pending';
    }

    /**
     * ✅ Helper: Build Faspay response
     */
    private function buildFaspayResponse(array $parts)
    {
        return [
            'response'      => 'Payment Notification',
            'trx_id'        => $parts['trx_id']        ?? '',
            'merchant_id'   => $parts['merchant_id']   ?? '',
            'merchant'      => $parts['merchant']      ?? '',
            'bill_no'       => $parts['bill_no']       ?? '',
            'response_code' => $parts['response_code'] ?? '01',
            'response_desc' => $parts['response_desc'] ?? 'Failed',
            'response_date' => now()->format('Y-m-d H:i:s'),
        ];
    }

    /**
     * ✅ MANUAL BCA PAGE
     */
    public function manualBcaPage(Request $request)
{
    try {
        $orderId = $request->input('order_id');
        $trxId = $request->input('trx_id');
        $billNo = $request->input('bill_no') ?: "MANUAL-" . $orderId;
        $amount = (int) $request->input('amount');
        $pricePerParticipant = (int) $request->input('price_per_participant');
        $registrationType = $request->input('registration_type');
        $totalParticipants = (int) $request->input('total_participants');
        $participantsJson = $request->input('participants');
        $expiredAt = $request->input('expired_at');
        $voucherDiscount = (int) $request->input('voucher_discount', 0);
        $voucherCode = $request->input('voucher_code');

        $participants = json_decode($participantsJson, true);

        // ✅ Final amount setelah diskon
        $finalAmount = $amount;

        Log::info('✅ MANUAL BCA PAGE LOADED', [
            'order_id' => $orderId,
            'bill_no' => $billNo,
            'amount' => $finalAmount,
            'originalAmount' => $amount,
            'voucherDiscount' => $voucherDiscount,
            'voucherCode' => $voucherCode,
            'pricePerParticipant' => $pricePerParticipant,
            'registrationType' => $registrationType,
            'totalParticipants' => $totalParticipants,
            'participants' => $participants,
            'expiredAt' => $expiredAt,
        ]);

        // ✅ TAMBAHKAN INI - RENDER HALAMAN MANUAL BCA
        return Inertia::render('Payment/ManualBca', [
            'orderId' => $orderId,
            'trxId' => $trxId,
            'billNo' => $billNo,
            'amount' => $finalAmount, // ✅ Amount setelah voucher
            'originalAmount' => $amount,
            'voucherDiscount' => $voucherDiscount,
            'voucherCode' => $voucherCode,
            'pricePerParticipant' => $pricePerParticipant,
            'registrationType' => $registrationType,
            'totalParticipants' => $totalParticipants,
            'participants' => $participants,
            'expiredAt' => $expiredAt,
            'bankAccount' => [
                'bank' => 'BCA',
                'accountNumber' => '1234567890', // ✅ Ganti dengan nomor rekening asli
                'accountName' => 'Event Archery', // ✅ Ganti dengan nama rekening asli
            ],
        ]);

    } catch (\Exception $e) {
        Log::error('❌ MANUAL BCA PAGE FAILED', [
            'error' => $e->getMessage(),
            'trace' => $e->getTraceAsString(),
        ]);
        
        return redirect()->route('form.show_form')
            ->with('error', 'Gagal membuka halaman transfer manual: ' . $e->getMessage());
    }
}
}

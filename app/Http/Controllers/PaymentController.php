<?php

namespace App\Http\Controllers;

use App\Jobs\GenerateQr;
use App\Jobs\SendQrToWhatsapp;
use App\Models\Registration;
use App\Services\FaspayService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PaymentController extends Controller
{
    protected $faspayService;

    public function __construct(FaspayService $faspayService)
    {
        $this->faspayService = $faspayService;
    }

    /**
     * ✅ Halaman Checkout — tampilkan detail transaksi
     */
    public function checkout(Request $request)
    {
        try {
            Log::info('💡 DEBUG SESSION KEYS', [
                'id' => session()->getId(),
                'keys' => array_keys(session()->all()),
                'has_checkout_participants' => session()->has('checkout_participants'),
                'checkout_data' => session('checkout_participants'),
            ]);

            $registrationType  = session('checkout_registration_type');
            $participants      = session('checkout_participants');
            $totalParticipants = session('checkout_total_participants');

            if (!$participants || empty($participants)) {
                return redirect()->route('form.show_form')
                    ->with('error', 'Sesi checkout telah berakhir. Silakan isi form kembali.');
            }

            $pricePerParticipant = (int) config('faspay.price_per_participant', 150000);
            $amount = $pricePerParticipant * $totalParticipants;
            $orderId = 'ARCHERY-' . date('Ymd') . '-' . uniqid();

            // ✅ Format item detail
            $itemDetails = [];
            foreach ($participants as $idx => $p) {
                $itemDetails[] = [
                    'name'     => "Peserta " . ($idx + 1) . ": {$p['name']}",
                    'price'    => $pricePerParticipant,
                    'quantity' => 1,
                ];
            }

            // ✅ Ambil data customer dari peserta pertama
            $customerData = [
                'name'  => $participants[0]['name'] ?? 'Customer',
                'phone' => $participants[0]['phone'] ?? '',
                'email' => $participants[0]['email'] ?? 'test@dummy.email',
            ];

            // ✅ Request ke Faspay
            $paymentData = $this->faspayService->createPayment($orderId, $amount, $customerData, $itemDetails);
            if (empty($paymentData) || !$paymentData['success']) {
                throw new \Exception('Gagal membuat transaksi ke Faspay.');
            }

            // ✅ Simpan data penting di session
            session([
                'checkout_order_id'     => $orderId,
                'checkout_bill_no'      => $paymentData['bill_no'] ?? null,
                'checkout_trx_id'       => $paymentData['trx_id'] ?? null,
                'checkout_amount'       => $amount,
                'checkout_redirect_url' => $paymentData['redirect_url'] ?? null,
            ]);

            Log::info('✅ PAYMENT DATA STORED IN SESSION', [
                'order_id' => $orderId,
                'bill_no'  => $paymentData['bill_no'] ?? null,
                'trx_id'   => $paymentData['trx_id'] ?? null,
                'amount'   => $amount,
            ]);

            // ✅ Render halaman checkout Inertia
            return Inertia::render('Payment/Checkout', [
                'orderId'             => $orderId,
                'trxId'               => $paymentData['trx_id'] ?? null,
                'billNo'              => $paymentData['bill_no'],
                'amount'              => $amount,
                'pricePerParticipant' => $pricePerParticipant,
                'registrationType'    => $registrationType,
                'totalParticipants'   => $totalParticipants,
                'participants'        => $participants,
                'itemDetails'         => $itemDetails,
                'paymentChannels'     => $paymentData['payment_channels'] ?? [],
                'expiredAt'           => now()->addMinutes(60)->format('Y-m-d H:i:s'),
                'isDevelopment'       => config('app.env') === 'local',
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
     * ✅ Proses simpan transaksi ke database & redirect ke Faspay
     */
    public function processPayment(Request $request)
    {
        DB::beginTransaction();
        try {
            $orderId   = session('checkout_order_id');
            $billNo    = session('checkout_bill_no');
            $redirect  = session('checkout_redirect_url');
            $participants = session('checkout_participants');
            $registrationType = session('checkout_registration_type');
            $amount = session('checkout_amount');

            if (!$orderId || !$billNo || !$participants) {
                throw new \Exception('Parameter tidak lengkap (bill_no/order_id).');
            }

            $pricePerParticipant = (int) config('faspay.price_per_participant', 150000);
            $paymentTimeout = (int) config('faspay.payment_timeout', 60);

            // ✅ Simpan tiap peserta sebagai record baru
            foreach ($participants as $p) {
                Registration::create([
                    'registration_type'  => $registrationType,
                    'name'               => $p['name'],
                    'phone'              => $p['phone'],
                    'club'               => $p['club'],
                    'gender'             => $p['gender'],
                    'domicile'           => $p['domicile'],
                    'birth_date'         => $p['birth_date'],
                    'shirt_size'         => $p['shirt_size'],
                    'has_bow'            => $p['has_bow'] ?? 'no',
                    'bow_main_category'  => $p['bow_main_category'] ?? null,
                    'bow_category'       => $p['bow_category'] ?? null,
                    'order_id'           => $orderId,
                    'bill_no'            => $billNo,
                    'trx_id'             => null,
                    'amount'             => $pricePerParticipant,
                    'payment_channel'    => 'XPRS',
                    'is_approved'        => false,
                    'payment_status'     => 'pending',
                    'payment_expired_at' => now()->addMinutes($paymentTimeout),
                ]);
            }

            DB::commit();

            return $redirect
                ? redirect()->away($redirect)
                : redirect()->route('payment.waiting', ['registrationId' => 1])
                    ->with('message', 'Silakan selesaikan pembayaran.');
        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('❌ PAYMENT PROCESS FAILED', [
                'error' => $e->getMessage(),
                'request_data' => $request->all(),
            ]);
            return back()->withErrors(['error' => 'Gagal memproses pembayaran: ' . $e->getMessage()]);
        }
    }

    /**
     * ✅ Callback resmi dari Faspay (notifikasi status pembayaran)
     */
    public function callback(Request $request)
    {
        try {
            $data = $request->all();
            if (empty($data)) {
                return response()->json(['message' => 'Empty payload'], 400);
            }

            Log::info('📥 FASPAY CALLBACK RECEIVED', $data);

            // ✅ Validasi signature agar tidak bisa spoofing
            if (method_exists($this->faspayService, 'verifySignature') && 
                !$this->faspayService->verifySignature($data)) {
                Log::warning('⚠️ INVALID SIGNATURE RECEIVED', $data);
                return response()->json(['message' => 'Invalid signature'], 400);
            }

            $billNo = $data['bill_no'] ?? '';
            $trxId  = $data['trx_id'] ?? '';
            $status = $data['payment_status_code'] ?? '';

            $registrations = Registration::where('bill_no', $billNo)->get();
            if ($registrations->isEmpty()) {
                Log::warning('⚠️ CALLBACK BILL NOT FOUND', ['bill_no' => $billNo]);
                return response()->json(['message' => 'Registration not found'], 404);
            }

            $newStatus = $this->mapFaspayStatus($status);
            foreach ($registrations as $reg) {
                $reg->update([
                    'trx_id'          => $trxId ?: $reg->trx_id,
                    'payment_status'  => $newStatus,
                    'paid_at'         => $newStatus === 'paid' ? now() : null,
                ]);

                if ($newStatus === 'paid') {
                    GenerateQr::dispatch($reg);
                    SendQrToWhatsapp::dispatch($reg)->delay(now()->addSeconds(5));
                }
            }

            return response()->json(['message' => 'Callback processed.']);
        } catch (\Exception $e) {
            Log::error('❌ CALLBACK FAILED', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);
            return response()->json(['message' => 'Callback failed'], 500);
        }
    }

    protected function mapFaspayStatus($statusCode)
    {
        // ✅ Mapping resmi dari Faspay docs
        $statusMap = [
            '2' => 'paid',     // payment success
            '7' => 'expired',  // expired / timeout
            '8' => 'cancelled',
            '9' => 'failed',   // failed / rejected
        ];
        return $statusMap[$statusCode] ?? 'pending';
    }
}

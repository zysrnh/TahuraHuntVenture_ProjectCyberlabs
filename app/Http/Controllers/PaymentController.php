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
     * ✅ CHECKOUT PAGE — Halaman utama sebelum redirect ke Faspay
     */
    public function checkout(Request $request)
    {
        try {
            // 🔍 Debug Session
            Log::info('💡 DEBUG SESSION KEYS', [
                'id' => session()->getId(),
                'keys' => array_keys(session()->all()),
                'has_checkout_participants' => session()->has('checkout_participants'),
                'checkout_data' => session('checkout_participants'),
            ]);

            // 🔹 Ambil data dari session
            $registrationType  = session('checkout_registration_type');
            $participants      = session('checkout_participants');
            $totalParticipants = session('checkout_total_participants');

            if (!$participants || empty($participants)) {
                Log::warning('⚠️ No checkout data found in session', [
                    'session_all' => session()->all(),
                ]);

                return redirect()->route('form.show_form')
                    ->with('error', 'Sesi checkout telah berakhir. Silakan isi form kembali.');
            }

            // 🔹 Hitung total pembayaran
            $pricePerParticipant = (int) config('faspay.price_per_participant', 150000);
            $amount = $pricePerParticipant * $totalParticipants;
            $orderId = 'ARCHERY-' . date('Ymd') . '-' . uniqid();

            // 🔹 Siapkan detail item
            $itemDetails = [];
            foreach ($participants as $idx => $p) {
                $itemDetails[] = [
                    'name'     => "Peserta " . ($idx + 1) . ": {$p['name']}",
                    'price'    => $pricePerParticipant,
                    'quantity' => 1,
                ];
            }

            // 🔹 Customer data (ambil peserta pertama)
$customerData = [
    'name'  => $participants[0]['name'] ?? 'Customer',
    'phone' => $participants[0]['phone'] ?? '',
    'email' => $participants[0]['email'] ?? 'test@dummy.email', // ✅ fallback default agar tidak kosong
];


            // 🔹 Buat transaksi Faspay
            $paymentData = $this->faspayService->createPayment(
                $orderId,
                $amount,
                $customerData,
                $itemDetails
            );

if (empty($paymentData) || !$paymentData['success']) {
    throw new \Exception('Gagal membuat transaksi ke Faspay (cek data email, phone, atau merchant ID).');
}


            // 🔹 Simpan data ke session
            session([
                'checkout_order_id'     => $orderId,
                'checkout_trx_id'       => $paymentData['trx_id'] ?? null,
                'checkout_bill_no'      => $paymentData['bill_no'] ?? null,
                'checkout_amount'       => $amount,
                'checkout_redirect_url' => $paymentData['redirect_url'] ?? null,
            ]);

            Log::info('✅ PAYMENT DATA STORED IN SESSION', [
                'order_id' => $orderId,
                'trx_id' => $paymentData['trx_id'] ?? null,
                'amount' => $amount,
            ]);

            // 🔹 Render halaman checkout
            return Inertia::render('Payment/Checkout', [
                'orderId'             => $orderId,
                'trxId'               => $paymentData['trx_id'],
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
     * ✅ PROCESS PAYMENT — Simpan ke database & redirect ke Faspay
     */
    public function processPayment(Request $request)
    {
        DB::beginTransaction();
        try {
            $orderId        = $request->input('order_id');
            $trxId          = $request->input('trx_id');
            $paymentChannel = $request->input('payment_channel');

            if (!$orderId || !$trxId || !$paymentChannel) {
                throw new \Exception('Parameter tidak lengkap.');
            }

            $participants     = session('checkout_participants');
            $registrationType = session('checkout_registration_type');
            $amount           = session('checkout_amount');
            $redirectUrl      = session('checkout_redirect_url');

            if (!$participants || empty($participants)) {
                throw new \Exception('Data checkout tidak ditemukan. Silakan isi ulang form.');
            }

            $pricePerParticipant = (int) config('faspay.price_per_participant', 150000);
            $paymentTimeout = (int) config('faspay.payment_timeout', 60);

            $createdRegistrations = [];
            foreach ($participants as $p) {
                $registration = Registration::create([
                    'registration_type'   => $registrationType,
                    'name'                => $p['name'],
                    'phone'               => $p['phone'],
                    'club'                => $p['club'],
                    'gender'              => $p['gender'],
                    'domicile'            => $p['domicile'],
                    'birth_date'          => $p['birth_date'],
                    'shirt_size'          => $p['shirt_size'],
                    'has_bow'             => $p['has_bow'] ?? 'no',
                    'bow_main_category'   => $p['bow_main_category'] ?? null,
                    'bow_category'        => $p['bow_category'] ?? null,
                    'order_id'            => $orderId,
                    'trx_id'              => $trxId,
                    'bill_no'             => session('checkout_bill_no') ?? null,
                    'amount'              => $pricePerParticipant,
                    'payment_channel'     => $paymentChannel,
                    'is_approved'         => false,
                    'payment_status'      => 'pending',
                    'payment_expired_at'  => now()->addMinutes($paymentTimeout),
                ]);
                $createdRegistrations[] = $registration;
            }

            DB::commit();

            // Hapus data session checkout agar bersih
            session()->forget([
                'checkout_registration_type',
                'checkout_participants',
                'checkout_total_participants',
                'checkout_amount',
            ]);

            return $redirectUrl
                ? redirect()->away($redirectUrl)
                : redirect()->route('payment.waiting', ['registrationId' => $createdRegistrations[0]->id])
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
     * ✅ CALLBACK DARI FASPAY
     */
    public function callback(Request $request)
    {
        try {
            $data = $request->all();
            if (empty($data)) {
                Log::warning('⚠️ Empty Faspay callback payload');
                return response()->json(['message' => 'Empty payload'], 400);
            }

            Log::info('📥 FASPAY CALLBACK RECEIVED', ['data' => $data]);

            if (!$this->faspayService->verifySignature($data)) {
                Log::error('❌ INVALID FASPAY SIGNATURE', ['data' => $data]);
                return response()->json(['message' => 'Invalid signature'], 400);
            }

            $billNo = $data['bill_no'] ?? '';
            $trxId = $data['trx_id'] ?? '';
            $status = $data['payment_status_code'] ?? '';

            $registrations = Registration::where('trx_id', $trxId)
                ->orWhere('bill_no', $billNo)
                ->get();

            if ($registrations->isEmpty()) {
                Log::warning('⚠️ Registration not found for callback', compact('trxId', 'billNo'));
                return response()->json(['message' => 'Registration not found'], 404);
            }

            $newStatus = $this->mapFaspayStatus($status);
            foreach ($registrations as $reg) {
                $reg->update([
                    'payment_status' => $newStatus,
                    'paid_at' => $newStatus === 'paid' ? now() : null,
                ]);

                if ($newStatus === 'paid') {
                    GenerateQr::dispatch($reg);
                    SendQrToWhatsapp::dispatch($reg)->delay(now()->addSeconds(5));
                }
            }

            return response()->json(['message' => 'Callback processed.']);
        } catch (\Exception $e) {
            Log::error('❌ CALLBACK FAILED', ['error' => $e->getMessage()]);
            return response()->json(['message' => 'Callback failed'], 500);
        }
    }

    protected function mapFaspayStatus($statusCode)
    {
        $statusMap = ['2' => 'paid', '7' => 'expired', '9' => 'failed'];
        return $statusMap[$statusCode] ?? 'pending';
    }
}

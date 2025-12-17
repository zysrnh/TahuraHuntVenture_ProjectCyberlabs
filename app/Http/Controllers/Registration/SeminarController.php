<?php

namespace App\Http\Controllers\Registration;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateQr;
use App\Models\Registration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Illuminate\Validation\ValidationException;

class SeminarController extends Controller
{
    public function showForm()
    {
        return Inertia::render('Registration/Seminar', [
            'images' => [
                'logo' => asset('images/archery_logo.png'),
            ],
        ]);
    }

    /**
     * ✅ PREPARE CHECKOUT
     * - Validasi input
     * - Simpan data peserta ke DB dengan status pending
     * - Generate QR code langsung (belum kirim WA)
     * - Redirect ke checkout
     */
    public function prepareCheckout(Request $request)
    {
        DB::beginTransaction();
        try {
            Log::info('📥 PREPARE CHECKOUT START', [
                'participants_count' => count($request->input('participants', [])),
                'registration_type' => $request->input('registration_type'),
            ]);

            // ✅ VALIDASI INPUT
            $validated = $request->validate([
                'registration_type' => 'required|in:individual,group',
                'participants' => 'required|array|min:1|max:5',
                'participants.*.name' => 'required|string|max:255',
                'participants.*.phone' => 'required|string',
                'participants.*.club' => 'required|string',
                'participants.*.club_manual' => 'nullable|string|max:255',
                'participants.*.gender' => 'required|in:male,female',
                'participants.*.domicile' => 'required|string',
                'participants.*.birth_date' => 'required|date|before:2012-12-31',
                'participants.*.shirt_size' => 'required|in:XS,S,M,L,XL,XXL,XXXL',
                'participants.*.has_bow' => 'nullable|in:yes,no',
                'participants.*.bow_category' => [
                    'required',
                    'string',
                    function ($attribute, $value, $fail) {
                        $validCategories = [
                            'compound-target',
                            'compound-hunting',
                            'recurve-wooden',
                            'recurve-olympic',
                            'recurve-hunting',
                            'recurve-barebow',
                            'recurve-recreational',
                            'traditional-horsebow',
                            'traditional-jemparing',
                        ];
                        if (!in_array($value, $validCategories)) {
                            $fail('Kategori busur tidak valid.');
                        }
                    },
                ],
            ]);

            Log::info('✅ VALIDATION PASSED');

            // ✅ Generate order_id
            $orderId = 'ARCHERY-' . date('Ymd') . '-' . uniqid();
            $savedRegistrations = [];

            // ✅ SIMPAN DATA - FIX: Simpan bow_category langsung dari form
            foreach ($validated['participants'] as $participant) {
                $cleanPhone = $this->cleanPhoneNumber($participant['phone']);

                $clubName = $participant['club'] === 'other' && !empty($participant['club_manual'])
                    ? $participant['club_manual']
                    : $participant['club'];

                // ✅ PERBAIKAN: Simpan bow_category langsung tanpa diubah
                // Format dari form sudah benar: "compound-target", "recurve-barebow", dll
                $bowCategory = $participant['bow_category'];

                $registration = Registration::create([
                    'registration_type' => $validated['registration_type'],
                    'name' => $participant['name'],
                    'phone' => $cleanPhone,
                    'email' => $participant['email'] ?? 'test@dummy.email',
                    'club' => $clubName,
                    'gender' => $participant['gender'],
                    'domicile' => $participant['domicile'],
                    'birth_date' => $participant['birth_date'],
                    'shirt_size' => $participant['shirt_size'],
                    'has_bow' => $participant['has_bow'] ?? 'no',
                    'bow_category' => $bowCategory, // ✅ Simpan format lengkap
                    'order_id' => $orderId,
                    'bill_no' => null,
                    'trx_id' => null,
                    'amount' => 0,
                    'payment_channel' => 'XPRS',
                    'is_approved' => false,
                    'payment_status' => 'pending',
                    'payment_expired_at' => now()->addHours(1),
                ]);

                $savedRegistrations[] = $registration;
            }

            DB::commit();

            // ✅ SIMPAN SESSION
            session([
                'checkout_registration_type' => $validated['registration_type'],
                'checkout_order_id' => $orderId,
                'checkout_total_participants' => count($savedRegistrations),
                'checkout_registration_ids' => collect($savedRegistrations)->pluck('id')->toArray(),
            ]);

            Log::info('✅ REGISTRATIONS SAVED', [
                'order_id' => $orderId,
                'count' => count($savedRegistrations),
                'bow_categories' => collect($savedRegistrations)->pluck('bow_category')->toArray(),
            ]);

            // ✅ KIRIM RESPONSE DULU
            $response = response()->json([
                'success' => true,
                'redirect_url' => route('payment.checkout'),
            ]);

            // ✅ QR GENERATION SETELAH RESPONSE (pakai terminate)
            app()->terminating(function () use ($savedRegistrations) {
                foreach ($savedRegistrations as $registration) {
                    GenerateQr::dispatch($registration);
                    Log::info('✅ QR QUEUED', ['id' => $registration->id]);
                }
            });

            return $response;

        } catch (ValidationException $e) {
            DB::rollBack();
            Log::error('❌ VALIDATION ERROR', ['errors' => $e->errors()]);
            throw $e;

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('❌ PREPARE CHECKOUT ERROR', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan: ' . $e->getMessage()
            ], 500);
        }
    }

    private function cleanPhoneNumber(string $phone): string
    {
        $cleaned = preg_replace('/[^0-9]/', '', $phone);
        if (substr($cleaned, 0, 2) === '62') {
            return '0' . substr($cleaned, 2);
        }
        return $cleaned;
    }
}
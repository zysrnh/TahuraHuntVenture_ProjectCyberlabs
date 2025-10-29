<?php

namespace App\Http\Controllers\Registration;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;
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
     * - Simpan data peserta ke session (belum ke DB)
     * - Redirect ke route('payment.checkout') yang akan membuat transaksi Faspay
     */
    public function prepareCheckout(Request $request)
    {
        try {
            Log::info('📥 PREPARE CHECKOUT START', [
                'participants_count' => count($request->input('participants', [])),
                'registration_type' => $request->input('registration_type'),
                'session_id' => session()->getId(),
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
                'participants.*.bow_main_category' => 'nullable|in:compound,recurve,traditional',
                'participants.*.bow_category' => [
                    'required',
                    'string',
                    function ($attribute, $value, $fail) {
                        $validCategories = [
                            // Compound
                            'compound-target',
                            'compound-hunting',
                            // Recurve
                            'recurve-wooden',
                            'recurve-olympic',
                            'recurve-hunting',
                            'recurve-barebow',
                            'recurve-recreational',
                            // Traditional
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

            // ✅ VALIDASI MANUAL CLUB
            foreach ($validated['participants'] as $index => $participant) {
                if ($participant['club'] === 'other' && empty($participant['club_manual'])) {
                    throw ValidationException::withMessages([
                        "participants.{$index}.club_manual" => "Nama club wajib diisi jika memilih 'Lainnya'."
                    ]);
                }
            }

            // ✅ CLEAN & MAP DATA PESERTA
            $preparedParticipants = [];
            foreach ($validated['participants'] as $participant) {
                $cleanPhone = $this->cleanPhoneNumber($participant['phone']);

                $clubName = $participant['club'] === 'other' && !empty($participant['club_manual'])
                    ? $participant['club_manual']
                    : $participant['club'];

                $parts = explode('-', $participant['bow_category']);
                $mainCat = $parts[0];
                $subCat = $parts[1] ?? null;

                if (in_array($mainCat, ['compound', 'recurve'])) {
                    $bowMainCategory = 'modern';
                    $bowCategory = $mainCat;
                } else {
                    $bowMainCategory = 'traditional';
                    $bowCategory = $subCat === 'jemparing' ? 'wooden' : 'horsebow';
                }

               $preparedParticipants[] = [
    'name' => $participant['name'],
    'phone' => $cleanPhone,
    'email' => $participant['email'] ?? 'test@dummy.email', // ✅ tambahkan baris ini
    'club' => $clubName,
    'gender' => $participant['gender'],
    'domicile' => $participant['domicile'],
    'birth_date' => $participant['birth_date'],
    'shirt_size' => $participant['shirt_size'],
    'has_bow' => $participant['has_bow'] ?? 'no',
    'bow_main_category' => $bowMainCategory,
    'bow_category' => $bowCategory,
];

            }

            // ✅ SIMPAN KE SESSION UNTUK PaymentController
            session([
                'checkout_registration_type' => $validated['registration_type'],
                'checkout_participants' => $preparedParticipants,
                'checkout_total_participants' => count($preparedParticipants),
            ]);

            Log::info('✅ DATA STORED IN SESSION', [
                'session_id' => session()->getId(),
                'participants' => count($preparedParticipants),
            ]);

            // ✅ REDIRECT KE PAYMENT CHECKOUT (bukan langsung ke Faspay)
            // PaymentController akan memanggil FaspayService untuk buat transaksi
// ✅ KIRIM RESPONSE JSON AGAR FRONTEND BISA REDIRECT MANUAL
return response()->json([
    'success' => true,
    'redirect_url' => route('payment.checkout'),
]);

        } catch (ValidationException $e) {
            Log::error('❌ VALIDATION ERROR', ['errors' => $e->errors()]);
            throw $e;

        } catch (\Exception $e) {
            Log::error('❌ PREPARE CHECKOUT ERROR', [
                'message' => $e->getMessage(),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);

            return back()
                ->withErrors(['error' => 'Terjadi kesalahan: ' . $e->getMessage()])
                ->withInput();
        }
    }

    /**
     * Utility: Membersihkan format nomor HP
     */
    private function cleanPhoneNumber(string $phone): string
    {
        $cleaned = preg_replace('/[^0-9]/', '', $phone);
        if (substr($cleaned, 0, 2) === '62') {
            return '0' . substr($cleaned, 2);
        }
        return $cleaned;
    }
}

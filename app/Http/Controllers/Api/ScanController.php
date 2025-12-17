<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Registration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ScanController extends Controller
{
    /**
     * Mark attendance (Scan Kehadiran)
     */
    public function mark(Request $request)
    {
        try {
            // Validate request
            $validated = $request->validate([
                'unique_code' => 'required|string',
            ]);

            // Find registration
            $registration = Registration::where('unique_code', $validated['unique_code'])->first();

            // If not found
            if (!$registration) {
                return response()->json([
                    'success' => false,
                    'message' => 'Kode QR tidak valid. Registrasi tidak ditemukan.',
                    'data'    => null,
                ], 404);
            }

            // If not approved
            if (!$registration->is_approved) {
                return response()->json([
                    'success' => false,
                    'message' => 'Registrasi belum disetujui oleh admin. Silakan hubungi panitia.',
                    'data'    => $registration,
                ], 403);
            }

            // Check if already attended
            if ($registration->has_attended) {
                return response()->json([
                    'success' => false,
                    'message' => 'Peserta sudah melakukan check-in sebelumnya pada ' . 
                                $registration->attended_at->format('d M Y H:i') . '.',
                    'data'    => $registration,
                ], 409);
            }

            // Mark attendance
            $registration->update([
                'has_attended' => true,
                'attended_at' => now(),
            ]);

            // Refresh the model to get updated data
            $registration->refresh();

            // Log successful attendance
            Log::info('Attendance marked', [
                'unique_code' => $validated['unique_code'],
                'name' => $registration->name,
                'attended_at' => $registration->attended_at,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Check-in berhasil! Selamat mengikuti acara ISMI.',
                'data'    => $registration,
            ], 200);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid. Pastikan QR Code terscanning dengan benar.',
                'data'    => null,
            ], 422);
        } catch (\Exception $e) {
            Log::error('Attendance marking failed', [
                'error' => $e->getMessage(),
                'unique_code' => $request->unique_code ?? null,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan sistem. Silakan coba lagi atau hubungi panitia.',
                'data'    => null,
            ], 500);
        }
    }

    /**
     * Mark trial attendance (Scan Free Trial)
     */
    public function markTrial(Request $request)
    {
        try {
            // Validate request
            $validated = $request->validate([
                'unique_code' => 'required|string',
            ]);

            // Find registration
            $registration = Registration::where('unique_code', $validated['unique_code'])->first();

            // If not found
            if (!$registration) {
                return response()->json([
                    'success' => false,
                    'message' => 'Kode QR tidak valid. Registrasi tidak ditemukan.',
                    'data'    => null,
                ], 404);
            }

            // Check if already attended trial
            if ($registration->has_trial_attended) {
                return response()->json([
                    'success' => false,
                    'message' => 'Peserta sudah melakukan free trial sebelumnya pada ' . 
                                $registration->trial_attended_at->format('d M Y H:i') . '.',
                    'data'    => $registration,
                ], 409);
            }

            // Mark trial attendance
            $registration->update([
                'has_trial_attended' => true,
                'trial_attended_at' => now(),
            ]);

            // Refresh the model to get updated data
            $registration->refresh();

            // Log successful trial attendance
            Log::info('Trial attendance marked', [
                'unique_code' => $validated['unique_code'],
                'name' => $registration->name,
                'trial_attended_at' => $registration->trial_attended_at,
            ]);

            return response()->json([
                'success' => true,
                'message' => 'Free trial berhasil dicatat! Selamat mencoba archery.',
                'data'    => $registration,
            ], 200);

        } catch (\Illuminate\Validation\ValidationException $e) {
            return response()->json([
                'success' => false,
                'message' => 'Data tidak valid. Pastikan QR Code terscanning dengan benar.',
                'data'    => null,
            ], 422);
        } catch (\Exception $e) {
            Log::error('Trial attendance marking failed', [
                'error' => $e->getMessage(),
                'unique_code' => $request->unique_code ?? null,
            ]);

            return response()->json([
                'success' => false,
                'message' => 'Terjadi kesalahan sistem. Silakan coba lagi atau hubungi panitia.',
                'data'    => null,
            ], 500);
        }
    }
}
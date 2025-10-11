<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Registration;
use Illuminate\Http\Request;

class ScanController extends Controller
{
    public function mark(Request $request)
    {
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
                'message' => 'Registrasi tidak ditemukan.',
                'data'    => null,
            ], 404);
        }

        // If not approved
        if (!$registration->is_approved) {
            return response()->json([
                'success' => false,
                'message' => 'Registrasi belum disetujui.',
                'data'    => $registration,
            ], 403);
        }

        // Check if already attended
        if ($registration->has_attended) {
            return response()->json([
                'success' => false,
                'message' => 'Peserta sudah melakukan absensi sebelumnya.',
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

        return response()->json([
            'success' => true,
            'message' => 'Absensi berhasil dicatat.',
            'data'    => $registration,
        ], 200);
    }
}
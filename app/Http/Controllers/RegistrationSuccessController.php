<?php

namespace App\Http\Controllers;

use App\Models\Registration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;

class RegistrationSuccessController extends Controller
{
    /**
     * Handle the incoming request.
     * Menampilkan halaman sukses setelah registrasi berhasil.
     */
    public function __invoke(Request $request, Registration $registration)
    {
        // Pastikan URL adalah signed URL yang valid (untuk keamanan)
        if (!$request->hasValidSignature()) {
            abort(403, 'Invalid or expired link.');
        }

        // Render menggunakan Inertia - pastikan path component sesuai
        return Inertia::render('Registration/RegistrationSuccess', [
            'registration' => [
                'id' => $registration->id,
                'unique_code' => $registration->unique_code,
                'name' => $registration->name,
                'company_name' => $registration->company_name,
                'phone' => $registration->phone,
                'business_classification' => $registration->business_classification ?? null,
                'business_type' => $registration->business_type ?? null,
                'sponsor_name' => $registration->sponsor_name ?? null,
                'is_approved' => $registration->is_approved,
                'qr_code_url' => $registration->qr_code ? Storage::url($registration->qr_code) : null,
                'created_at' => $registration->created_at->format('d M Y H:i'),
            ],
            'message' => 'Registrasi berhasil! Data Anda akan diverifikasi oleh admin.'
        ]);
    }
}
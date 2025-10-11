<?php

namespace App\Http\Controllers\Registration;

use App\Http\Controllers\Controller;
use App\Jobs\GenerateQr;
use App\Models\Registration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\URL;
use Inertia\Inertia;
use Illuminate\Validation\ValidationException;
use Intervention\Image\Facades\Image;

class SeminarController extends Controller
{
    /**
     * Menampilkan halaman form registrasi BNI Seminar.
     */
    public function showForm()
    {
        return Inertia::render('Registration/Seminar', [
            'images' => [
                'logo_bni' => asset('images/Group7.png'),
            ],
        ]);
    }

    /**
     * Memproses data dari form registrasi BNI Seminar.
     */
    public function submitForm(Request $request)
    {
        try {
            // Validasi - ukuran max dikurangi ke 2MB karena sudah ada kompresi di frontend
            $validated = $request->validate([
                'name' => ['required', 'string', 'min:3', 'max:255'],
                'company_name' => ['required', 'string', 'max:255'],
                'phone' => ['required', 'string', 'regex:/^(\+?62|0)\d{8,}$/'],
                'business_classification' => ['required', 'string', 'max:255'],
                'business_type' => ['required', 'string', 'max:255'],
                'sponsor_name' => ['required', 'string', 'max:255'],
                'payment_proof' => ['required', 'file', 'mimes:jpeg,jpg,png', 'max:2048'], // Dikurangi ke 2MB
            ], [
                'name.required' => 'Nama lengkap wajib diisi.',
                'name.min' => 'Nama lengkap minimal 3 karakter.',
                'company_name.required' => 'Nama perusahaan wajib diisi.',
                'phone.required' => 'Nomor telepon wajib diisi.',
                'phone.regex' => 'Format nomor telepon tidak valid. Gunakan format: 0812... atau +6281...',
                'business_classification.required' => 'Klasifikasi usaha wajib diisi.',
                'business_type.required' => 'Barang/Jasa wajib diisi.',
                'sponsor_name.required' => 'Nama sponsor yang mengundang wajib diisi.',
                'payment_proof.required' => 'Bukti bayar wajib diupload.',
                'payment_proof.mimes' => 'Bukti bayar harus berupa file gambar (jpeg, jpg, png).',
                'payment_proof.max' => 'Ukuran file maksimal 2MB.',
            ]);

            // Upload file dengan kompresi
            $paymentProofPath = null;
            if ($request->hasFile('payment_proof')) {
                $file = $request->file('payment_proof');
                $filename = time() . '_' . uniqid() . '.jpg';
                
                // CARA 1: Tanpa Intervention Image (Simple & Fast)
                // Sudah cukup karena kompresi di frontend sudah jalan
                $paymentProofPath = $file->storeAs('payment_proofs', $filename, 'public');

                /* 
                // CARA 2: Dengan Intervention Image (Lebih Optimal)
                // Uncomment jika sudah install: composer require intervention/image
                
                $image = Image::make($file)
                    ->resize(1200, null, function ($constraint) {
                        $constraint->aspectRatio();
                        $constraint->upsize();
                    })
                    ->encode('jpg', 75); // Quality 75%
                    
                Storage::disk('public')->put('payment_proofs/' . $filename, (string) $image);
                $paymentProofPath = 'payment_proofs/' . $filename;
                */

                Log::info('Payment proof uploaded', [
                    'filename' => $filename,
                    'path' => $paymentProofPath,
                    'original_size' => $file->getSize(),
                ]);
            }

            // Simpan data ke database
            $registration = Registration::create([
                'name' => $validated['name'],
                'company_name' => $validated['company_name'],
                'phone' => $validated['phone'],
                'business_classification' => $validated['business_classification'],
                'business_type' => $validated['business_type'],
                'sponsor_name' => $validated['sponsor_name'],
                'payment_proof' => $paymentProofPath,
                'is_approved' => false,
                'approved_at' => null,
                'has_attended' => false,
            ]);

            Log::info('Registration created successfully', [
                'registration_id' => $registration->id,
                'unique_code' => $registration->unique_code,
                'name' => $registration->name,
            ]);

            // Generate QR Code (async untuk tidak memperlambat response)
            try {
                // Gunakan dispatch() bukan dispatchSync() agar tidak blocking
                GenerateQr::dispatch($registration);
            } catch (\Exception $e) {
                Log::warning('QR generation failed', ['error' => $e->getMessage()]);
            }

            // Return response untuk modal sukses di frontend
            return back()->with([
                'success' => true,
                'registration' => [
                    'id' => $registration->id,
                    'unique_code' => $registration->unique_code,
                    'name' => $registration->name,
                    'phone' => $registration->phone,
                ]
            ]);

        } catch (ValidationException $e) {
            Log::warning('Validation failed', [
                'errors' => $e->errors(),
            ]);

            return back()
                ->withErrors($e->errors())
                ->withInput($request->except('payment_proof'));

        } catch (\Exception $e) {
            Log::error('Registration submission failed', [
                'error' => $e->getMessage(),
                'trace' => $e->getTraceAsString(),
            ]);

            return back()
                ->with('error', 'Terjadi kesalahan pada server. Silakan coba lagi.')
                ->withInput($request->except('payment_proof'));
        }
    }

    /**
     * Menampilkan halaman welcome.
     */
    public function showWelcome()
    {
        return Inertia::render('Registration/Seminar/Welcome');
    }
}
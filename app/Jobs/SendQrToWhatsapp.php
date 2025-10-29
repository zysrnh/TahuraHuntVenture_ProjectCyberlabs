<?php

namespace App\Jobs;

use App\Models\Registration;
use App\Services\MessagingService;
use App\Services\TwilioService;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;
use Illuminate\Support\Facades\Log;

class SendQrToWhatsapp implements ShouldQueue
{
    use Queueable;

    /**
     * Create a new job instance.
     */
    public function __construct(public Registration $registration) {}

    /**
     * Execute the job.
     */
    public function handle(): void
    {
        try {
            $messagingService = app(MessagingService::class);
            $recipientNumber = $messagingService->parseTelToInternational($this->registration->phone);

            app(TwilioService::class)->sendMessageWithImage(
                $recipientNumber,
                $this->registration->qr_full_path,
                $this->registration,
            );

            // Update status approved setelah berhasil kirim
            $this->registration->update([
                'is_approved' => true,
                'approved_at' => now(),
            ]);

            Log::info('QR sent successfully and status updated', [
                'registration_id' => $this->registration->id,
                'phone' => $this->registration->phone,
            ]);

        } catch (\Exception $e) {
            Log::error('Failed to send QR to WhatsApp', [
                'registration_id' => $this->registration->id,
                'phone' => $this->registration->phone,
                'error' => $e->getMessage(),
            ]);
            
            // Throw exception agar job bisa di-retry
            throw $e;
        }
    }
}
<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Registration extends Model
{
    use SoftDeletes, HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'name',
        'phone',
        'company_name',
        'business_classification',  // Klasifikasi usaha dari form
        'business_type',            // Barang/Jasa dari form
        'sponsor_name',             // Sponsor yang mengundang dari form
        'payment_proof',            // Path file bukti bayar
        'unique_code',
        'is_approved',
        'approved_at',
        'has_attended',
        'attended_at',
        'last_blasted_at',
        'last_successful_sent_at',
        'whatsapp_send_attempts',
        'extras',
    ];

    protected $appends = [
        'qr_path',
        'qr_full_path',
    ];

    protected static function booted(): void
    {
        static::creating(function (Registration $registration) {
            if (empty($registration->unique_code)) {
                $registration->unique_code = static::generateUniqueCode();
            }
        });

        static::deleted(function (Registration $registration) {
            if ($registration->seat) {
                $registration->seat->update([
                    'registration_id' => null,
                ]);
            }
        });
    }

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'extras' => 'array',
            'approved_at' => 'datetime',
            'last_blasted_at' => 'datetime',
            'last_successful_sent_at' => 'datetime',
            'attended_at' => 'datetime',
            'has_attended' => 'boolean',
            'is_approved' => 'boolean',
        ];
    }

    // ==================================================
    // FUNGSI QR CODE TIDAK DIUBAH SAMA SEKALI
    // ==================================================
    protected function qrPath(): Attribute
    {
        return Attribute::make(
            get: fn() => asset('storage/qr_codes/' . $this->unique_code . '.png')
        );
    }

    protected function qrFullPath(): Attribute
    {
        return Attribute::make(
            get: fn() => 'storage/qr_codes/' . $this->unique_code . '.png'
        );
    }

    protected function qrDiskPath(): Attribute
    {
        return Attribute::make(
            get: fn() => 'qr_codes/' . $this->unique_code . '.png'
        );
    }
    // ==================================================
    // AKHIR DARI FUNGSI QR CODE
    // ==================================================

    /**
     * Get payment proof full path
     */
    protected function paymentProofPath(): Attribute
    {
        return Attribute::make(
            get: fn() => $this->payment_proof ? asset('storage/' . $this->payment_proof) : null
        );
    }

    public function getMessageStatusAttribute()
    {
        return $this->getWhatsappDeliveryStatus();
    }

    public function getWhatsappDeliveryStatus()
    {
        $latestLog = $this->latestTwilioLog;

        if (!$latestLog) {
            return 'not_sent';
        }

        return $latestLog->status;
    }

    public function hasSuccessfulWhatsappDelivery()
    {
        return $this->twilioLogs()
            ->whereIn('status', ['delivered', 'sent'])
            ->exists();
    }

    public function getFailedWhatsappAttempts()
    {
        return $this->twilioLogs()
            ->whereIn('status', ['failed', 'undelivered', 'rejected'])
            ->count();
    }

    /**
     * Generate a unique code.
     *
     * @return string
     */
    private static function generateUniqueCode(): string
    {
        $characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        $codeLength = 6;

        do {
            $code = '';
            for ($i = 0; $i < $codeLength; $i++) {
                $code .= $characters[rand(0, strlen($characters) - 1)];
            }
        } while (static::where('unique_code', $code)->exists());

        return $code;
    }

    /**
     * Get business classification label
     */
    public function getBusinessClassificationLabelAttribute()
    {
        return ucfirst($this->business_classification);
    }

    /**
     * Get business type label
     */
    public function getBusinessTypeLabelAttribute()
    {
        return ucfirst($this->business_type);
    }

    public function seat()
    {
        return $this->hasOne(Seat::class);
    }

    public function twilioLogs()
    {
        return $this->hasMany(TwilioLog::class);
    }

    public function latestTwilioLog()
    {   
        return $this->hasOne(TwilioLog::class)->latestOfMany();
    }
}
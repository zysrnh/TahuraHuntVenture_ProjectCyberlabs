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
        'registration_type',
        'name',
        'phone',
        'club',
        'gender',
        'domicile',
        'birth_date',
        'shirt_size',
        'has_bow',
        'bow_main_category',
        'bow_category',
        'unique_code',
        'is_approved',
        'approved_at',
        // Faspay Payment fields
        'order_id',
        'trx_id',
        'bill_no',
        'payment_channel',
        'payment_channel_name',
        'redirect_url',
        'amount',
        'payment_status',
        'paid_at',
        'payment_expired_at',
        'payment_response',
        'payment_signature',
        // ✅ VOUCHER FIELDS - TAMBAHAN BARU
        'voucher_code',
        'voucher_discount',
        // Attendance fields
        'has_attended',
        'attended_at',
        'has_trial_attended',
        'trial_attended_at',
        // WhatsApp fields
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
            'paid_at' => 'datetime',
            'payment_expired_at' => 'datetime',
            'last_blasted_at' => 'datetime',
            'last_successful_sent_at' => 'datetime',
            'attended_at' => 'datetime',
            'trial_attended_at' => 'datetime',
            'birth_date' => 'date',
            'has_attended' => 'boolean',
            'has_trial_attended' => 'boolean',
            'is_approved' => 'boolean',
            // ✅ VOUCHER CASTS - TAMBAHAN BARU
            'voucher_discount' => 'integer',
        ];
    }

    // ==================================================
    // QR CODE METHODS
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
    // WHATSAPP METHODS
    // ==================================================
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

    // ==================================================
    // ATTRIBUTE GETTERS
    // ==================================================
    public function getRegistrationTypeLabelAttribute()
    {
        return $this->registration_type === 'individual' ? 'Individu' : 'Grup';
    }

    /**
     * ✅ Bow Category Label
     */
    public function getBowCategoryLabelAttribute()
    {
        $labels = [
            // Compound
            'compound-target' => 'Compound - Target',
            'compound-hunting' => 'Compound - Hunting',
            
            // Recurve
            'recurve-wooden' => 'Recurve - Wooden',
            'recurve-olympic' => 'Recurve - Olympic',
            'recurve-hunting' => 'Recurve - Hunting',
            'recurve-barebow' => 'Recurve - Barebow',
            'recurve-recreational' => 'Recurve - Recreational',
            
            // Traditional
            'traditional-horsebow' => 'Traditional - Horsebow',
            'traditional-jemparing' => 'Traditional - Jemparing',
        ];

        return $labels[$this->bow_category] ?? '-';
    }

    /**
     * ✅ Bow Main Category Label
     */
    public function getBowMainCategoryLabelAttribute()
    {
        $labels = [
            'compound' => 'Compound',
            'recurve' => 'Recurve',
            'traditional' => 'Traditional',
        ];

        return $labels[$this->bow_main_category] ?? '-';
    }

    public function getGenderLabelAttribute()
    {
        return $this->gender === 'male' ? 'Laki-laki' : 'Perempuan';
    }

    public function getHasBowLabelAttribute()
    {
        if ($this->has_bow === null) {
            return '-';
        }
        return $this->has_bow === 'yes' ? 'Ya' : 'Tidak';
    }

    /**
     * ✅ Payment Status Label
     */
    public function getPaymentStatusLabelAttribute()
    {
        $labels = [
            'pending' => 'Menunggu Pembayaran',
            'paid' => 'Sudah Dibayar',
            'failed' => 'Gagal',
            'expired' => 'Kadaluarsa',
            'cancelled' => 'Dibatalkan',
        ];

        return $labels[$this->payment_status] ?? '-';
    }

    /**
     * ✅ Payment Status Color
     */
    public function getPaymentStatusColorAttribute()
    {
        $colors = [
            'pending' => 'warning',
            'paid' => 'success',
            'failed' => 'danger',
            'expired' => 'secondary',
            'cancelled' => 'dark',
        ];

        return $colors[$this->payment_status] ?? 'secondary';
    }

    /**
     * Check if registration is paid
     */
    public function isPaid()
    {
        return $this->payment_status === 'paid';
    }

    /**
     * Check if payment is pending
     */
    public function isPaymentPending()
    {
        return $this->payment_status === 'pending';
    }

    /**
     * Check if payment is expired
     */
    public function isPaymentExpired()
    {
        return $this->payment_status === 'expired' || 
               ($this->payment_expired_at && $this->payment_expired_at->isPast());
    }

    /**
     * Get payment channel name
     */
    public function getPaymentChannelNameAttribute()
    {
        $channels = config('faspay.channels', []);
        
        if (isset($channels[$this->payment_channel])) {
            return $channels[$this->payment_channel]['name'];
        }
        
        return $this->attributes['payment_channel_name'] ?? '-';
    }

    /**
     * ✅ Get voucher info (NEW)
     */
    public function getVoucherInfoAttribute()
    {
        if (empty($this->voucher_code)) {
            return null;
        }

        return [
            'code' => $this->voucher_code,
            'discount' => $this->voucher_discount,
            'formatted_discount' => 'Rp ' . number_format($this->voucher_discount, 0, ',', '.'),
        ];
    }

    /**
     * ✅ Get final amount after voucher discount (NEW)
     */
    public function getFinalAmountAttribute()
    {
        return max(0, $this->amount - ($this->voucher_discount ?? 0));
    }

    /**
     * Get all participants (main + extras from JSON)
     */
    public function getAllParticipantsAttribute()
    {
        $participants = [
            [
                'name' => $this->name,
                'phone' => $this->phone,
                'club' => $this->club,
                'gender' => $this->gender,
                'domicile' => $this->domicile,
                'birth_date' => $this->birth_date,
                'shirt_size' => $this->shirt_size,
            ]
        ];

        if ($this->registration_type === 'group' && !empty($this->extras)) {
            $participants = array_merge($participants, $this->extras);
        }

        return $participants;
    }

    /**
     * Get total participants count
     */
    public function getTotalParticipantsAttribute()
    {
        if ($this->registration_type === 'individual') {
            return 1;
        }

        return 1 + (is_array($this->extras) ? count($this->extras) : 0);
    }

    // ==================================================
    // RELATIONSHIPS
    // ==================================================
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

    public function scores()
    {
        return $this->hasMany(PlayerScore::class);
    }

    public function endTotals()
    {
        return $this->hasMany(PlayerEndTotal::class);
    }
}
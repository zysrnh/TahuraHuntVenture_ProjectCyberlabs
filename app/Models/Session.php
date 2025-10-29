<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Session extends Model
{
    use HasFactory;
    
    protected $table = 'sessions';

    protected $fillable = [
        'registration_id',
        'stage',
        'session_name',
        'target',
        'distance',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    /**
     * Relasi ke Registration
     */
    public function registration()
    {
        return $this->belongsTo(Registration::class);
    }
}
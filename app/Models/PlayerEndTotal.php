<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlayerEndTotal extends Model
{
    protected $fillable = [
        'registration_id',
        'player_name',
        'unique_code',
        'club',
        'bow_category',
        'round_name',
        'end_number',
        'end_total',
        'running_total',
        'time_taken_seconds',      // ✅ TAMBAH
        'end_started_at',          // ✅ TAMBAH
        'end_finished_at',         // ✅ TAMBAH
    ];

    protected $casts = [
        'end_started_at' => 'datetime',   // ✅ TAMBAH
        'end_finished_at' => 'datetime',  // ✅ TAMBAH
    ];

    public function registration()
    {
        return $this->belongsTo(Registration::class);
    }
}
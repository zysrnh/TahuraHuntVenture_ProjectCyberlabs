<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlayerScore extends Model
{
    protected $fillable = [
        'registration_id',
        'player_name',       // ✅ TAMBAH
        'unique_code',       // ✅ TAMBAH
        'club',              // ✅ TAMBAH
        'bow_category',      // ✅ TAMBAH
        'round_name',
        'end_number',
        'arrow_number',
        'score_value',
        'score_numeric',
    ];

    public function registration()
    {
        return $this->belongsTo(Registration::class);
    }
}
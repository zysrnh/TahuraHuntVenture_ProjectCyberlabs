<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PlayerEndTotal extends Model
{
    protected $fillable = [
        'registration_id',
        'player_name',       // ✅ TAMBAH
        'unique_code',       // ✅ TAMBAH
        'club',              // ✅ TAMBAH
        'bow_category',      // ✅ TAMBAH
        'round_name',
        'end_number',
        'end_total',
        'running_total',
    ];

    public function registration()
    {
        return $this->belongsTo(Registration::class);
    }
}
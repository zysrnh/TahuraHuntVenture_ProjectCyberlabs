<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        // Tambah kolom timer ke player_end_totals
        Schema::table('player_end_totals', function (Blueprint $table) {
            $table->integer('time_taken_seconds')->default(0)->after('running_total');
            $table->timestamp('end_started_at')->nullable()->after('time_taken_seconds');
            $table->timestamp('end_finished_at')->nullable()->after('end_started_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('player_end_totals', function (Blueprint $table) {
            $table->dropColumn(['time_taken_seconds', 'end_started_at', 'end_finished_at']);
        });
    }
};
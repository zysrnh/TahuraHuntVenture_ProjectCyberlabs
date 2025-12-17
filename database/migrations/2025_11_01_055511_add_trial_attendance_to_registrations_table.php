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
        Schema::table('registrations', function (Blueprint $table) {
            // ==========================================
            // KEHADIRAN FREE TRIAL
            // ==========================================
            $table->boolean('has_trial_attended')
                  ->default(false)
                  ->after('has_attended')
                  ->comment('Status kehadiran free trial');
            
            $table->timestamp('trial_attended_at')
                  ->nullable()
                  ->after('has_trial_attended')
                  ->comment('Waktu check-in free trial');
            
            // ==========================================
            // INDEX UNTUK PERFORMA QUERY
            // ==========================================
            $table->index('has_trial_attended', 'idx_has_trial_attended');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('registrations', function (Blueprint $table) {
            $table->dropIndex('idx_has_trial_attended');
            $table->dropColumn(['has_trial_attended', 'trial_attended_at']);
        });
    }
};
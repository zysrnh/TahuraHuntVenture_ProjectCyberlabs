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
        Schema::create('registrations', function (Blueprint $table) {
            $table->id();
            
            // Data Peserta
            $table->string('name');
            $table->string('phone');
            
            // Data Perusahaan
            $table->string('company_name');
            $table->text('company_address')->nullable();
            
            // Klasifikasi Usaha - disesuaikan dengan form
            $table->string('business_classification'); // Klasifikasi Usaha dari form
            $table->string('business_type');           // Barang/Jasa dari form
            
            // Sponsor - disesuaikan dengan form
            $table->string('sponsor_name'); // Sponsor yang mengundang
            $table->string('payment_proof')->nullable(); // Path file bukti bayar
            
            // Sistem
            $table->string('unique_code')->unique();
            $table->boolean('is_approved')->default(false);
            $table->timestamp('approved_at')->nullable();
            
            // Kehadiran - hanya satu kehadiran
            $table->boolean('has_attended')->default(false);
            $table->timestamp('attended_at')->nullable();
            
            // WhatsApp
            $table->timestamp('last_blasted_at')->nullable();
            $table->timestamp('last_successful_sent_at')->nullable();
            $table->integer('whatsapp_send_attempts')->default(0);
            
            // Extra Data (JSON untuk data tambahan yang mungkin diperlukan)
            $table->json('extras')->nullable();
            
            $table->softDeletes();
            $table->timestamps();
            
            // Indexes untuk performa
            $table->index('phone');
            $table->index('company_name');
            $table->index('business_type');
            $table->index('is_approved');
            $table->index('has_attended');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('registrations');
    }
};
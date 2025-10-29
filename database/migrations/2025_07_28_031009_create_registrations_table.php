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
        // ==========================================
        // TABLE: REGISTRATIONS
        // ==========================================
        Schema::create('registrations', function (Blueprint $table) {
            $table->id();
            
            // ==========================================
            // TIPE REGISTRASI
            // ==========================================
            $table->enum('registration_type', ['individual', 'group'])
                  ->default('individual')
                  ->comment('Tipe registrasi: individual atau group');
            
            // ==========================================
            // DATA PESERTA UTAMA / GROUP LEADER
            // ==========================================
            $table->string('name', 255)
                  ->comment('Nama lengkap peserta');
            
            $table->string('phone', 20)
                  ->comment('Nomor WhatsApp peserta (untuk QR Code)');
            
            $table->string('club', 255)
                  ->comment('Asal club atau umum');
            
            $table->enum('gender', ['male', 'female'])
                  ->comment('Jenis kelamin peserta');
            
            $table->string('domicile', 100)
                  ->comment('Domisili/kota asal peserta');
            
            $table->date('birth_date')
                  ->comment('Tanggal lahir peserta');
            
            $table->string('shirt_size', 10)
                  ->comment('Ukuran baju: XS, S, M, L, XL, XXL, XXXL');
            
            // ==========================================
            // DATA BUSUR
            // ==========================================
            $table->enum('has_bow', ['yes', 'no'])
                  ->nullable()
                  ->comment('Apakah peserta membawa/memiliki busur');
            
            $table->enum('bow_main_category', ['modern', 'traditional'])
                  ->nullable()
                  ->comment('Kategori utama busur: modern (hunting) atau traditional');
            
            $table->enum('bow_category', ['compound', 'recurve', 'composite', 'wooden', 'horsebow'])
                  ->nullable()
                  ->comment('Sub-kategori busur spesifik');
            
            // ==========================================
            // SISTEM & APPROVAL
            // ==========================================
            $table->string('unique_code', 50)
                  ->unique()
                  ->comment('Kode unik registrasi untuk QR Code');
            
            $table->boolean('is_approved')
                  ->default(false)
                  ->comment('Status approval registrasi');
            
            $table->timestamp('approved_at')
                  ->nullable()
                  ->comment('Waktu approval registrasi');
            
            // ==========================================
            // PAYMENT (FASPAY) - UPDATED
            // ==========================================
            $table->string('order_id', 100)
                  ->nullable()
                  ->comment('Order ID - BISA DUPLIKAT untuk group registration');
            
            $table->string('trx_id', 100)
                  ->nullable()
                  ->comment('Transaction ID dari Faspay (unique per transaction)');
            
            $table->string('bill_no', 100)
                  ->nullable()
                  ->comment('Bill Number dari Faspay');
            
            $table->string('payment_channel', 50)
                  ->nullable()
                  ->comment('Channel pembayaran yang dipilih (VA, QRIS, dll)');
            
            $table->string('payment_channel_name', 100)
                  ->nullable()
                  ->comment('Nama channel pembayaran');
            
            $table->text('redirect_url')
                  ->nullable()
                  ->comment('URL redirect untuk pembayaran Faspay');
            
            $table->decimal('amount', 10, 2)
                  ->default(0)
                  ->comment('Jumlah pembayaran');
            
            $table->enum('payment_status', ['pending', 'paid', 'failed', 'expired', 'cancelled'])
                  ->default('pending')
                  ->comment('Status pembayaran');
            
            $table->timestamp('paid_at')
                  ->nullable()
                  ->comment('Waktu pembayaran berhasil');
            
            $table->timestamp('payment_expired_at')
                  ->nullable()
                  ->comment('Waktu kadaluarsa pembayaran');
            
            // ==========================================
            // FASPAY CALLBACK DATA
            // ==========================================
            $table->text('payment_response')
                  ->nullable()
                  ->comment('Response lengkap dari Faspay (JSON)');
            
            $table->string('payment_signature', 255)
                  ->nullable()
                  ->comment('Signature dari Faspay untuk validasi');
            
            // ==========================================
            // KEHADIRAN
            // ==========================================
            $table->boolean('has_attended')
                  ->default(false)
                  ->comment('Status kehadiran peserta');
            
            $table->timestamp('attended_at')
                  ->nullable()
                  ->comment('Waktu check-in peserta');
            
            // ==========================================
            // WHATSAPP NOTIFICATION
            // ==========================================
            $table->timestamp('last_blasted_at')
                  ->nullable()
                  ->comment('Waktu terakhir blast WhatsApp');
            
            $table->timestamp('last_successful_sent_at')
                  ->nullable()
                  ->comment('Waktu terakhir WhatsApp berhasil terkirim');
            
            $table->integer('whatsapp_send_attempts')
                  ->default(0)
                  ->comment('Jumlah percobaan pengiriman WhatsApp');
            
            // ==========================================
            // DATA PESERTA TAMBAHAN (UNTUK GROUP)
            // ==========================================
            $table->json('extras')
                  ->nullable()
                  ->comment('Data peserta tambahan untuk registrasi group (format JSON array)');
            
            // ==========================================
            // TIMESTAMPS & SOFT DELETE
            // ==========================================
            $table->softDeletes()
                  ->comment('Soft delete timestamp');
            
            $table->timestamps();
            
            // ==========================================
            // INDEXES UNTUK PERFORMA QUERY
            // ==========================================
            $table->index('phone', 'idx_phone');
            $table->index('club', 'idx_club');
            $table->index('order_id', 'idx_order_id');
            $table->index('trx_id', 'idx_trx_id');
            $table->index('bill_no', 'idx_bill_no');
            $table->index('registration_type', 'idx_registration_type');
            $table->index('bow_main_category', 'idx_bow_main_category');
            $table->index('bow_category', 'idx_bow_category');
            $table->index('is_approved', 'idx_is_approved');
            $table->index('has_attended', 'idx_has_attended');
            $table->index('has_bow', 'idx_has_bow');
            $table->index('payment_status', 'idx_payment_status');
            $table->index('created_at', 'idx_created_at');
            $table->index(['registration_type', 'is_approved'], 'idx_reg_type_approved');
            $table->index(['bow_main_category', 'bow_category'], 'idx_bow_categories');
        });

        // ==========================================
        // TABLE: PLAYER_SCORES (TIDAK BERUBAH)
        // ==========================================
        Schema::create('player_scores', function (Blueprint $table) {
            $table->id();
            
            $table->foreignId('registration_id')
                  ->constrained()
                  ->onDelete('cascade')
                  ->comment('Foreign key ke table registrations');
            
            $table->string('player_name')
                  ->comment('Nama player (denormalized)');
            
            $table->string('unique_code', 6)
                  ->comment('Kode unik player (denormalized)');
            
            $table->string('club')
                  ->nullable()
                  ->comment('Nama club player (denormalized)');
            
            $table->string('bow_category')
                  ->nullable()
                  ->comment('Kategori busur player (denormalized)');
            
            $table->string('round_name', 100)
                  ->nullable()
                  ->comment('Nama ronde pertandingan');
            
            $table->integer('end_number')
                  ->comment('Nomor end (1-10)');
            
            $table->integer('arrow_number')
                  ->comment('Nomor anak panah dalam end (1-6)');
            
            $table->string('score_value', 10)
                  ->nullable()
                  ->comment('Nilai score dalam bentuk string (X, M, atau angka 0-10)');
            
            $table->integer('score_numeric')
                  ->default(0)
                  ->comment('Nilai score dalam bentuk numerik untuk kalkulasi (X=10, M=0)');
            
            $table->timestamps();
            
            $table->index('registration_id', 'idx_ps_registration_id');
            $table->index('unique_code', 'idx_ps_unique_code');
            $table->index('club', 'idx_ps_club');
            $table->index('bow_category', 'idx_ps_bow_category');
            $table->index('round_name', 'idx_ps_round_name');
            $table->index(['registration_id', 'end_number'], 'idx_ps_reg_end');
        });

        // ==========================================
        // TABLE: PLAYER_END_TOTALS (TIDAK BERUBAH)
        // ==========================================
        Schema::create('player_end_totals', function (Blueprint $table) {
            $table->id();
            
            $table->foreignId('registration_id')
                  ->constrained()
                  ->onDelete('cascade')
                  ->comment('Foreign key ke table registrations');
            
            $table->string('player_name')
                  ->comment('Nama player (denormalized)');
            
            $table->string('unique_code', 6)
                  ->comment('Kode unik player (denormalized)');
            
            $table->string('club')
                  ->nullable()
                  ->comment('Nama club player (denormalized)');
            
            $table->string('bow_category')
                  ->nullable()
                  ->comment('Kategori busur player (denormalized)');
            
            $table->string('round_name', 100)
                  ->nullable()
                  ->comment('Nama ronde pertandingan');
            
            $table->integer('end_number')
                  ->comment('Nomor end (1-10)');
            
            $table->integer('end_total')
                  ->default(0)
                  ->comment('Total score per end (sum of 6 arrows)');
            
            $table->integer('running_total')
                  ->default(0)
                  ->comment('Total akumulasi score sampai end ini');
            
            $table->timestamps();
            
            $table->index('registration_id', 'idx_pet_registration_id');
            $table->index('unique_code', 'idx_pet_unique_code');
            $table->index('club', 'idx_pet_club');
            $table->index('bow_category', 'idx_pet_bow_category');
            $table->index('round_name', 'idx_pet_round_name');
            $table->index(['registration_id', 'end_number'], 'idx_pet_reg_end');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('player_end_totals');
        Schema::dropIfExists('player_scores');
        Schema::dropIfExists('registrations');
    }
};
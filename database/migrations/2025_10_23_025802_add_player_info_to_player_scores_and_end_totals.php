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
        // Update tabel player_scores
        Schema::table('player_scores', function (Blueprint $table) {
            if (!Schema::hasColumn('player_scores', 'player_name')) {
                $table->string('player_name')->after('registration_id');
            }
            if (!Schema::hasColumn('player_scores', 'unique_code')) {
                $table->string('unique_code', 6)->after('player_name');
            }
            if (!Schema::hasColumn('player_scores', 'club')) {
                $table->string('club')->nullable()->after('unique_code');
            }
            if (!Schema::hasColumn('player_scores', 'bow_category')) {
                $table->string('bow_category')->nullable()->after('club');
            }
        });

        // Update tabel player_end_totals
        Schema::table('player_end_totals', function (Blueprint $table) {
            if (!Schema::hasColumn('player_end_totals', 'player_name')) {
                $table->string('player_name')->after('registration_id');
            }
            if (!Schema::hasColumn('player_end_totals', 'unique_code')) {
                $table->string('unique_code', 6)->after('player_name');
            }
            if (!Schema::hasColumn('player_end_totals', 'club')) {
                $table->string('club')->nullable()->after('unique_code');
            }
            if (!Schema::hasColumn('player_end_totals', 'bow_category')) {
                $table->string('bow_category')->nullable()->after('club');
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('player_scores', function (Blueprint $table) {
            $columns = ['player_name', 'unique_code', 'club', 'bow_category'];
            foreach ($columns as $column) {
                if (Schema::hasColumn('player_scores', $column)) {
                    $table->dropColumn($column);
                }
            }
        });

        Schema::table('player_end_totals', function (Blueprint $table) {
            $columns = ['player_name', 'unique_code', 'club', 'bow_category'];
            foreach ($columns as $column) {
                if (Schema::hasColumn('player_end_totals', $column)) {
                    $table->dropColumn($column);
                }
            }
        });
    }
};

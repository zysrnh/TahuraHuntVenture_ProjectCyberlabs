<?php

namespace App\Http\Controllers;

use App\Models\Registration;
use App\Models\PlayerScore;
use App\Models\PlayerEndTotal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class PlayerScoringController extends Controller
{
    /**
     * Show login form
     */
    public function showLogin()
    {
        return Inertia::render('PlayerLogin');
    }

    /**
     * Authenticate player using unique_code
     */
    public function authenticate(Request $request)
    {
        $request->validate([
            'unique_code' => 'required|string|size:6',
        ], [
            'unique_code.required' => 'Kode unik wajib diisi',
            'unique_code.size' => 'Kode unik harus 6 karakter',
        ]);

        $uniqueCode = strtoupper(trim($request->unique_code));

        // Cari registrasi berdasarkan unique_code
        $registration = Registration::where('unique_code', $uniqueCode)->first();

        if (!$registration) {
            return back()->withErrors([
                'unique_code' => 'Kode unik tidak ditemukan. Silakan periksa kembali kode Anda.'
            ]);
        }

        // Simpan session
        session([
            'player_id' => $registration->id,
            'player_code' => $registration->unique_code,
            'player_name' => $registration->name,
        ]);

        // Redirect ke halaman profil terlebih dahulu
        return redirect()->route('player.profile');
    }

    /**
     * Show player profile page
     */
    public function showProfile(Request $request)
    {
        $playerId = session('player_id');

        if (!$playerId) {
            return redirect()->route('player.login');
        }

        $registration = Registration::find($playerId);

        if (!$registration) {
            session()->forget(['player_id', 'player_code', 'player_name']);
            return redirect()->route('player.login')
                ->withErrors(['error' => 'Session tidak valid']);
        }

        // Hitung usia dengan benar
        $age = null;
        if ($registration->birth_date) {
            $birthDate = \Carbon\Carbon::parse($registration->birth_date);
            $age = $birthDate->age;
        }

        return Inertia::render('PlayerProfile', [
            'player' => [
                'id' => $registration->id,
                'unique_code' => $registration->unique_code,
                'name' => $registration->name,
                'phone' => $registration->phone,
                'club' => $registration->club,
                'gender' => $registration->gender,
                'age' => $age,
                'domicile' => $registration->domicile,
                'category' => $registration->bow_category_label,
                'created_at' => $registration->created_at,
            ],
        ]);
    }

    /**
     * Show scoring page (Dashboard)
     */
    public function index(Request $request)
    {
        $playerId = session('player_id');

        if (!$playerId) {
            return redirect()->route('player.login');
        }

        $registration = Registration::with(['seat'])->find($playerId);

        if (!$registration) {
            session()->forget(['player_id', 'player_code', 'player_name']);
            return redirect()->route('player.login')
                ->withErrors(['error' => 'Session tidak valid']);
        }

        // Get round name from query parameter, default to "Qualification Round"
        $roundName = $request->get('round', 'Qualification Round');

        return Inertia::render('PlayerScoring', [
            'player' => [
                'id' => $registration->id,
                'unique_code' => $registration->unique_code,
                'name' => $registration->name,
                'phone' => $registration->phone,
                'club' => $registration->club,
                'gender' => $registration->gender,
                'gender_label' => $registration->gender_label,
                'domicile' => $registration->domicile,
                'shirt_size' => $registration->shirt_size,
                'bow_category' => $registration->bow_category,
                'bow_category_label' => $registration->bow_category_label,
                'bow_main_category' => $registration->bow_main_category,
                'bow_main_category_label' => $registration->bow_main_category_label,
                'has_bow' => $registration->has_bow,
                'has_bow_label' => $registration->has_bow_label,
                'registration_type' => $registration->registration_type,
                'registration_type_label' => $registration->registration_type_label,
                'total_participants' => $registration->total_participants,
                'all_participants' => $registration->all_participants,
                'seat' => $registration->seat ? [
                    'seat_number' => $registration->seat->seat_number,
                    'area' => $registration->seat->area,
                ] : null,
                'has_attended' => $registration->has_attended,
                'attended_at' => $registration->attended_at?->format('d/m/Y H:i'),
            ],
            'qr_path' => $registration->qr_path,
            'round_name' => $roundName,
        ]);
    }

    /**
     * Save scores to database (FINAL SAVE)
     */
    public function saveToHistory(Request $request)
    {
        $request->validate([
            'round_name' => 'required|string',
            'scores' => 'required|array',
            'total_score' => 'required|integer',
        ]);

        // Get player from session
        $playerId = session('player_id');

        if (!$playerId) {
            return response()->json([
                'success' => false,
                'message' => 'Session expired. Silakan login kembali.',
            ], 401);
        }

        $registration = Registration::find($playerId);

        if (!$registration) {
            return response()->json([
                'success' => false,
                'message' => 'Player tidak ditemukan.',
            ], 404);
        }

        try {
            DB::beginTransaction();

            // ✅ AMBIL WAKTU SEKARANG DENGAN TIMEZONE INDONESIA (WIB)
            $now = \Carbon\Carbon::now('Asia/Jakarta');

            // Delete existing scores for this round (if re-saving)
            PlayerScore::where('registration_id', $registration->id)
                ->where('round_name', $request->round_name)
                ->delete();
            
            PlayerEndTotal::where('registration_id', $registration->id)
                ->where('round_name', $request->round_name)
                ->delete();

            // Process each end
            foreach ($request->scores as $endData) {
                $end_number = $endData['end_number'];
                $arrows = $endData['arrows'];
                $end_total = $endData['end_total'];
                $running_total = $endData['running_total'];

                // Save each arrow to player_scores
                foreach ($arrows as $arrow_index => $arrow_value) {
                    if ($arrow_value !== null) {
                        PlayerScore::create([
                            'registration_id' => $registration->id,
                            'player_name' => $registration->name,
                            'unique_code' => $registration->unique_code,
                            'club' => $registration->club,
                            'bow_category' => $registration->bow_category,
                            'round_name' => $request->round_name,
                            'end_number' => $end_number,
                            'arrow_number' => $arrow_index + 1,
                            'score_value' => $arrow_value,
                            'score_numeric' => $this->getScoreNumeric($arrow_value),
                            // ✅ SET WAKTU SEKARANG
                            'created_at' => $now,
                            'updated_at' => $now,
                        ]);
                    }
                }

                // Save end total to player_end_totals
                PlayerEndTotal::create([
                    'registration_id' => $registration->id,
                    'player_name' => $registration->name,
                    'unique_code' => $registration->unique_code,
                    'club' => $registration->club,
                    'bow_category' => $registration->bow_category,
                    'round_name' => $request->round_name,
                    'end_number' => $end_number,
                    'end_total' => $end_total,
                    'running_total' => $running_total,
                    // ✅ SET WAKTU SEKARANG
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Score berhasil disimpan!',
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            
            \Log::error('Error saving player scores: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Gagal menyimpan score: ' . $e->getMessage(),
            ], 500);
        }
    }

    /**
     * Convert score value to numeric
     */
    private function getScoreNumeric($scoreValue)
    {
        if ($scoreValue === 'X' || $scoreValue === '10') {
            return 10;
        }
        if ($scoreValue === 'M') {
            return 0;
        }
        return (int) $scoreValue;
    }

    /**
     * Show player scoring history
     */
    public function showHistory(Request $request)
    {
        $playerId = session('player_id');

        if (!$playerId) {
            return redirect()->route('player.login');
        }

        $registration = Registration::find($playerId);

        if (!$registration) {
            session()->forget(['player_id', 'player_code', 'player_name']);
            return redirect()->route('player.login')
                ->withErrors(['error' => 'Session tidak valid']);
        }

        // Get all scoring history
        $history = PlayerEndTotal::where('registration_id', $registration->id)
            ->select('round_name', DB::raw('MAX(running_total) as total_score'), DB::raw('MAX(created_at) as date'))
            ->groupBy('round_name')
            ->orderBy('date', 'desc')
            ->get();

        return Inertia::render('PlayerHistory', [
            'player' => [
                'id' => $registration->id,
                'unique_code' => $registration->unique_code,
                'name' => $registration->name,
                'club' => $registration->club,
            ],
            'history' => $history,
        ]);
    }

    /**
     * Logout player
     */
    public function logout()
    {
        session()->forget(['player_id', 'player_code', 'player_name']);
        return redirect()->route('player.login')
            ->with('success', 'Berhasil logout');
    }

    public function selectRound(Request $request)
    {
        $playerId = session('player_id');

        if (!$playerId) {
            return redirect()->route('player.login');
        }

        $registration = Registration::find($playerId);

        if (!$registration) {
            session()->forget(['player_id', 'player_code', 'player_name']);
            return redirect()->route('player.login')
                ->withErrors(['error' => 'Session tidak valid']);
        }

        // Define available rounds
        $availableRounds = [
            [
                'id' => 'qualification',
                'name' => 'Qualification Round',
                'description' => '36 arrows (6 ends × 6 arrows)',
                'icon' => '🎯'
            ],
            [
                'id' => 'elimination',
                'name' => 'Elimination Round',
                'description' => '15 arrows (3 sets × 5 arrows)',
                'icon' => '⚔️'
            ],
            [
                'id' => 'semifinal',
                'name' => 'Semi Final',
                'description' => '15 arrows (3 sets × 5 arrows)',
                'icon' => '🏆'
            ],
            [
                'id' => 'final',
                'name' => 'Final Round',
                'description' => '15 arrows (3 sets × 5 arrows)',
                'icon' => '👑'
            ],
        ];

        return Inertia::render('PlayerRoundSelection', [
            'player' => [
                'id' => $registration->id,
                'unique_code' => $registration->unique_code,
                'name' => $registration->name,
                'club' => $registration->club,
                'bow_category_label' => $registration->bow_category_label,
            ],
            'availableRounds' => $availableRounds,
        ]);
    }

    public function getScoreDetail(Request $request)
    {
        $playerId = session('player_id');

        if (!$playerId) {
            return response()->json([
                'success' => false,
                'message' => 'Session expired',
            ], 401);
        }

        $roundName = $request->query('round');

        if (!$roundName) {
            return response()->json([
                'success' => false,
                'message' => 'Round name required',
            ], 400);
        }

        $registration = Registration::find($playerId);

        if (!$registration) {
            return response()->json([
                'success' => false,
                'message' => 'Player not found',
            ], 404);
        }

        try {
            // Get all scores for this round
            $scores = PlayerScore::where('registration_id', $registration->id)
                ->where('round_name', $roundName)
                ->orderBy('end_number')
                ->orderBy('arrow_number')
                ->get();

            // Get end totals
            $endTotals = PlayerEndTotal::where('registration_id', $registration->id)
                ->where('round_name', $roundName)
                ->orderBy('end_number')
                ->get();

            if ($endTotals->isEmpty()) {
                return response()->json([
                    'success' => false,
                    'message' => 'No data found for this round',
                ], 404);
            }

            // Group scores by end
            $groupedScores = [];
            foreach ($endTotals as $endTotal) {
                $endNumber = $endTotal->end_number;
                
                // Get arrows for this end
                $endScores = $scores->where('end_number', $endNumber)
                    ->sortBy('arrow_number');
                
                $arrows = [];
                for ($i = 1; $i <= 6; $i++) {
                    $arrow = $endScores->firstWhere('arrow_number', $i);
                    $arrows[] = $arrow ? $arrow->score_value : null;
                }
                
                $groupedScores[] = [
                    'end_number' => $endNumber,
                    'arrows' => $arrows,
                    'end_total' => $endTotal->end_total,
                    'running_total' => $endTotal->running_total,
                ];
            }

            // Calculate statistics
            $totalScore = $endTotals->last()->running_total ?? 0;
            $totalArrows = $scores->count();
            $average = $totalArrows > 0 ? round($totalScore / $totalArrows, 2) : 0;

            return response()->json([
                'success' => true,
                'round_name' => $roundName,
                'scores' => $groupedScores,
                'total_score' => $totalScore,
                'total_arrows' => $totalArrows,
                'average' => number_format($average, 2, '.', ''),
            ]);

        } catch (\Exception $e) {
            \Log::error('Error getting score detail: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to get score detail: ' . $e->getMessage(),
            ], 500);
        }
    }
}
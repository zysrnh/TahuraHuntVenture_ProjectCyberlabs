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
     * ✅ MODIFIED: Authenticate player (multi-player support)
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

        // ✅ Initialize multi-player session
        $players = session('players', []);

        // Check if player already in session
        $playerExists = collect($players)->firstWhere('id', $registration->id);

        if (!$playerExists) {
            // Add player to session
            $players[] = [
                'id' => $registration->id,
                'unique_code' => $registration->unique_code,
                'name' => $registration->name,
                'club' => $registration->club,
                'bow_category' => $registration->bow_category,
                'bow_category_label' => $registration->bow_category_label,
            ];
        }

        // Set session with multi-player support
        session([
            'players' => $players,
            'active_player_id' => $registration->id,
            // Keep backward compatibility
            'player_id' => $registration->id,
            'player_code' => $registration->unique_code,
            'player_name' => $registration->name,
        ]);

        return redirect()->route('player.profile');
    }

    /**
     * ✅ NEW: Add player to existing session
     */
    public function addPlayer(Request $request)
    {
        $request->validate([
            'unique_code' => 'required|string|size:6',
        ]);

        $uniqueCode = strtoupper(trim($request->unique_code));
        $registration = Registration::where('unique_code', $uniqueCode)->first();

        if (!$registration) {
            return response()->json([
                'success' => false,
                'message' => 'Kode unik tidak ditemukan.',
            ], 404);
        }

        // Get current players from session
        $players = session('players', []);

        // Check if already added
        $playerExists = collect($players)->firstWhere('id', $registration->id);
        if ($playerExists) {
            return response()->json([
                'success' => false,
                'message' => 'Pemain sudah ditambahkan.',
            ], 400);
        }

        // Check max 5 players
        if (count($players) >= 5) {
            return response()->json([
                'success' => false,
                'message' => 'Maksimal 5 pemain per device.',
            ], 400);
        }

        // Add new player
        $newPlayer = [
            'id' => $registration->id,
            'unique_code' => $registration->unique_code,
            'name' => $registration->name,
            'club' => $registration->club,
            'bow_category' => $registration->bow_category,
            'bow_category_label' => $registration->bow_category_label,
        ];

        $players[] = $newPlayer;

        // Update session
        session(['players' => $players]);

        return response()->json([
            'success' => true,
            'message' => 'Pemain berhasil ditambahkan.',
            'player' => $newPlayer,
            'total_players' => count($players),
        ]);
    }

    /**
     * ✅ NEW: Switch active player
     */
    // Di PlayerScoringController.php - method switchPlayer
    public function switchPlayer(Request $request)
    {
        $request->validate([
            'player_id' => 'required|integer',
        ]);

        $players = session('players', []);

        // Check if player exists in session
        $player = collect($players)->firstWhere('id', $request->player_id);

        if (!$player) {
            return response()->json([
                'success' => false,
                'message' => 'Player tidak ditemukan dalam session.',
            ], 404);
        }

        // Get full registration data
        $registration = Registration::find($request->player_id);

        if (!$registration) {
            return response()->json([
                'success' => false,
                'message' => 'Player tidak ditemukan di database.',
            ], 404);
        }

        // Update active player in session
        session([
            'active_player_id' => $registration->id,
            // Update backward compatibility vars
            'player_id' => $registration->id,
            'player_code' => $registration->unique_code,
            'player_name' => $registration->name,
        ]);

        // ✅ PERBAIKAN: Return FULL player data seperti di index()
        return response()->json([
            'success' => true,
            'message' => 'Player berhasil diganti.',
            'player' => [
                'id' => $registration->id,
                'unique_code' => $registration->unique_code,
                'name' => $registration->name,
                'phone' => $registration->phone,
                'club' => $registration->club,
                'gender' => $registration->gender,
                'bow_category' => $registration->bow_category,
                'bow_category_label' => $registration->bow_category_label,
            ],
        ]);
    }

    /**
     * ✅ NEW: Remove player from session
     */
    public function removePlayer(Request $request)
    {
        $request->validate([
            'player_id' => 'required|integer',
        ]);

        $players = session('players', []);
        $activePlayerId = session('active_player_id');

        // Filter out the player
        $players = array_values(array_filter($players, function ($p) use ($request) {
            return $p['id'] !== $request->player_id;
        }));

        // Update session
        session(['players' => $players]);

        // If removed player was active, switch to first player or clear session
        if ($activePlayerId === $request->player_id) {
            if (count($players) > 0) {
                session([
                    'active_player_id' => $players[0]['id'],
                    'player_id' => $players[0]['id'],
                    'player_code' => $players[0]['unique_code'],
                    'player_name' => $players[0]['name'],
                ]);
            } else {
                // No players left, clear session
                session()->forget(['players', 'active_player_id', 'player_id', 'player_code', 'player_name']);
            }
        }

        return response()->json([
            'success' => true,
            'message' => 'Pemain berhasil dihapus.',
            'remaining_players' => count($players),
        ]);
    }

    /**
     * ✅ NEW: Get all players in session
     */
    public function getSessionPlayers()
    {
        $players = session('players', []);
        $activePlayerId = session('active_player_id');

        return response()->json([
            'success' => true,
            'players' => $players,
            'active_player_id' => $activePlayerId,
            'total_players' => count($players),
        ]);
    }

    /**
     * Show player profile page
     */
    public function showProfile(Request $request)
    {
        // ✅ Use active_player_id if available, fallback to player_id
        $playerId = session('active_player_id') ?? session('player_id');

        if (!$playerId) {
            return redirect()->route('player.login');
        }

        $registration = Registration::find($playerId);

        if (!$registration) {
            session()->forget(['players', 'active_player_id', 'player_id', 'player_code', 'player_name']);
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
            'session_players' => session('players', []),
            'active_player_id' => session('active_player_id'),
        ]);
    }

    /**
     * Show scoring page (Dashboard)
     */
    public function index(Request $request)
    {
        // ✅ Use active_player_id if available, fallback to player_id
        $playerId = session('active_player_id') ?? session('player_id');

        if (!$playerId) {
            return redirect()->route('player.login');
        }

        $registration = Registration::with(['seat'])->find($playerId);

        if (!$registration) {
            session()->forget(['players', 'active_player_id', 'player_id', 'player_code', 'player_name']);
            return redirect()->route('player.login')
                ->withErrors(['error' => 'Session tidak valid']);
        }

        // Get round name from query parameter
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
            'session_players' => session('players', []),
            'active_player_id' => session('active_player_id'),
        ]);
    }

    /**
     * ✅ MODIFIED: Save scores to database (use active_player_id)
     */
    public function saveToHistory(Request $request)
    {
        $request->validate([
            'round_name' => 'required|string',
            'scores' => 'required|array',
            'total_score' => 'required|integer',
        ]);

        $playerId = session('active_player_id') ?? session('player_id');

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

            $now = \Carbon\Carbon::now('Asia/Jakarta');

            // Delete existing scores for this round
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

                // ✅ TAMBAH: Get timer data
                $timeTakenSeconds = $endData['time_taken_seconds'] ?? 0;
$endStartedAt = isset($endData['end_started_at']) && $endData['end_started_at']
    ? \Carbon\Carbon::parse($endData['end_started_at'])
    : null;
$endFinishedAt = isset($endData['end_finished_at']) && $endData['end_finished_at']
    ? \Carbon\Carbon::parse($endData['end_finished_at'])
    : null;

                // Save each arrow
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
                            'created_at' => $now,
                            'updated_at' => $now,
                        ]);
                    }
                }

                // ✅ MODIFIKASI: Save end total dengan timer data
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
                    'time_taken_seconds' => $timeTakenSeconds,      // ✅ TAMBAH
                    'end_started_at' => $endStartedAt,              // ✅ TAMBAH
                    'end_finished_at' => $endFinishedAt,            // ✅ TAMBAH
                    'created_at' => $now,
                    'updated_at' => $now,
                ]);
            }

            DB::commit();

            return response()->json([
                'success' => true,
                'message' => 'Score berhasil disimpan!',
                'saved_for' => [
                    'player_name' => $registration->name,
                    'unique_code' => $registration->unique_code,
                ],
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
    private function getScoreNumeric($scoreValue)
    {
        if ($scoreValue === 'X' || $scoreValue === '6') {
            return 6;
        }
        if ($scoreValue === 'M') {
            return 0;
        }
        return (int) $scoreValue;
    }

    public function showHistory(Request $request)
    {
        $playerId = session('active_player_id') ?? session('player_id');

        if (!$playerId) {
            return redirect()->route('player.login');
        }

        $registration = Registration::find($playerId);

        if (!$registration) {
            session()->forget(['players', 'active_player_id', 'player_id', 'player_code', 'player_name']);
            return redirect()->route('player.login')
                ->withErrors(['error' => 'Session tidak valid']);
        }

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
            'session_players' => session('players', []),
            'active_player_id' => session('active_player_id'),
        ]);
    }

    /**
     * ✅ MODIFIED: Logout (clear all multi-player session)
     */
    public function logout()
    {
        session()->forget(['players', 'active_player_id', 'player_id', 'player_code', 'player_name']);
        return redirect()->route('player.login')
            ->with('success', 'Berhasil logout');
    }

    public function getScoreDetail(Request $request)
    {
        $playerId = session('active_player_id') ?? session('player_id');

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
            $scores = PlayerScore::where('registration_id', $registration->id)
                ->where('round_name', $roundName)
                ->orderBy('end_number')
                ->orderBy('arrow_number')
                ->get();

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

            $groupedScores = [];
            foreach ($endTotals as $endTotal) {
                $endNumber = $endTotal->end_number;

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

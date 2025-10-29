<?php

namespace App\Http\Controllers;

use App\Models\PlayerEndTotal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class LeaderboardController extends Controller
{
    public function index(Request $request)
    {
        // Get selected round (default: latest round OR "all" for grand total)
        $selectedRound = $request->get('round', 'all');
        
        // Get selected category (optional filter)
        $selectedCategory = $request->get('category');
        
        // Get selected gender (optional filter)
        $selectedGender = $request->get('gender');

        // Get all available rounds
        $availableRounds = PlayerEndTotal::query()
            ->select('round_name')
            ->distinct()
            ->whereNotNull('round_name')
            ->orderBy('round_name')
            ->pluck('round_name')
            ->toArray();

        // Get all bow categories
        $availableCategories = PlayerEndTotal::query()
            ->select('bow_category')
            ->distinct()
            ->whereNotNull('bow_category')
            ->orderBy('bow_category')
            ->pluck('bow_category')
            ->toArray();

        // Build leaderboard query
        if ($selectedRound === 'all') {
            // ✅ GRAND TOTAL - Jumlahkan semua round
            $leaderboardQuery = PlayerEndTotal::query()
                ->select([
                    'registration_id',
                    'player_name',
                    'club',
                    'bow_category',
                    DB::raw('SUM(CASE WHEN end_number = (SELECT MAX(end_number) FROM player_end_totals pet2 WHERE pet2.registration_id = player_end_totals.registration_id AND pet2.round_name = player_end_totals.round_name) THEN running_total ELSE 0 END) as total_score'),
                    DB::raw('COUNT(DISTINCT CONCAT(round_name, "-", end_number)) as completed_ends'),
                    DB::raw('MAX(updated_at) as last_updated'),
                ])
                ->join('registrations', 'player_end_totals.registration_id', '=', 'registrations.id')
                ->addSelect('registrations.gender')
                ->groupBy([
                    'registration_id',
                    'player_name',
                    'club',
                    'bow_category',
                    'registrations.gender'
                ]);
        } else {
            // ✅ PER ROUND - Skor untuk round tertentu
            $leaderboardQuery = PlayerEndTotal::query()
                ->select([
                    'registration_id',
                    'player_name',
                    'club',
                    'bow_category',
                    'round_name',
                    DB::raw('MAX(running_total) as total_score'),
                    DB::raw('COUNT(DISTINCT end_number) as completed_ends'),
                    DB::raw('MAX(updated_at) as last_updated'),
                ])
                ->join('registrations', 'player_end_totals.registration_id', '=', 'registrations.id')
                ->addSelect('registrations.gender')
                ->where('round_name', $selectedRound)
                ->groupBy([
                    'registration_id',
                    'player_name',
                    'club',
                    'bow_category',
                    'round_name',
                    'registrations.gender'
                ]);
        }

        // Filter by category (optional)
        if ($selectedCategory) {
            $leaderboardQuery->where('bow_category', $selectedCategory);
        }

        // Filter by gender (optional)
        if ($selectedGender) {
            $leaderboardQuery->where('registrations.gender', $selectedGender);
        }

        // Get leaderboard data sorted by score
        $leaderboard = $leaderboardQuery
            ->orderBy('total_score', 'desc')
            ->orderBy('last_updated', 'asc') // Tie-breaker: earlier submission wins
            ->get()
            ->map(function ($item, $index) {
                return [
                    'rank' => $index + 1,
                    'player_name' => $item->player_name,
                    'club' => $item->club,
                    'bow_category' => $item->bow_category,
                    'gender' => $item->gender,
                    'total_score' => $item->total_score,
                    'completed_ends' => $item->completed_ends,
                    'last_updated' => $item->last_updated,
                ];
            });

        return Inertia::render('Leaderboard', [
            'leaderboard' => $leaderboard,
            'availableRounds' => $availableRounds,
            'availableCategories' => $availableCategories,
            'selectedRound' => $selectedRound,
            'selectedCategory' => $selectedCategory,
            'selectedGender' => $selectedGender,
        ]);
    }
}
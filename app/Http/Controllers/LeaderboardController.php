<?php

namespace App\Http\Controllers;

use App\Models\PlayerEndTotal;
use App\Models\PlayerScore;
use App\Models\Registration;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;

class LeaderboardController extends Controller
{
    /**
     * Display leaderboard with filters
     */
    public function index(Request $request)
    {
        try {
            // Get filter parameters
            $roundFilter = $request->get('round', 'all');
            $categoryFilter = $request->get('category', '');
            $genderFilter = $request->get('gender', '');

            Log::info('Leaderboard accessed', [
                'round_filter' => $roundFilter,
                'category_filter' => $categoryFilter,
                'gender_filter' => $genderFilter
            ]);

            // Base query untuk leaderboard dengan X count untuk tiebreaker
            $query = PlayerEndTotal::select(
                'player_end_totals.registration_id',
                'player_end_totals.player_name',
                'player_end_totals.unique_code',
                'player_end_totals.club',
                'player_end_totals.bow_category',
                'player_end_totals.round_name',
                'registrations.gender',
                DB::raw('MAX(running_total) as total_score'),
                DB::raw('COUNT(DISTINCT end_number) as total_ends'),
                DB::raw('MAX(player_end_totals.created_at) as latest_date')
            )
            ->join('registrations', 'player_end_totals.registration_id', '=', 'registrations.id')
            ->groupBy(
                'player_end_totals.registration_id',
                'player_end_totals.player_name',
                'player_end_totals.unique_code',
                'player_end_totals.club',
                'player_end_totals.bow_category',
                'player_end_totals.round_name',
                'registrations.gender'
            );

            // Apply round filter
            if ($roundFilter && $roundFilter !== 'all') {
                $query->where('player_end_totals.round_name', $roundFilter);
            }

            // Apply category filter
            if ($categoryFilter) {
                $query->where('player_end_totals.bow_category', $categoryFilter);
            }

            // Apply gender filter
            if ($genderFilter) {
                $query->where('registrations.gender', $genderFilter);
            }

            // Get all results first for X count calculation
            $allResults = $query->orderBy('total_score', 'desc')
                ->orderBy('latest_date', 'asc')
                ->get();

            // Add X count for each player
            foreach ($allResults as $result) {
                $xCount = PlayerScore::where('registration_id', $result->registration_id)
                    ->where('round_name', $result->round_name)
                    ->where('score_value', 'X')
                    ->count();
                
                $result->x_count = $xCount;
            }

            // Sort by total_score DESC, then by x_count DESC (tiebreaker)
            $sortedResults = $allResults->sortByDesc(function($item) {
                return [$item->total_score, $item->x_count];
            })->values();

            // Manual pagination
            $page = $request->get('page', 1);
            $perPage = 20;
            $total = $sortedResults->count();
            $lastPage = ceil($total / $perPage);
            
            $paginatedData = $sortedResults->slice(($page - 1) * $perPage, $perPage)->values();
            
            // Add rank to paginated data
            $startRank = ($page - 1) * $perPage + 1;
            $paginatedData = $paginatedData->map(function($item, $index) use ($startRank) {
                $item->rank = $startRank + $index;
                return $item;
            });

            // Create pagination links
            $links = [];
            
            // Previous
            $links[] = [
                'url' => $page > 1 ? url()->current() . '?' . http_build_query(array_merge($request->except('page'), ['page' => $page - 1])) : null,
                'label' => '&laquo; Previous',
                'active' => false,
            ];
            
            // Page numbers
            for ($i = 1; $i <= $lastPage; $i++) {
                $links[] = [
                    'url' => url()->current() . '?' . http_build_query(array_merge($request->except('page'), ['page' => $i])),
                    'label' => (string) $i,
                    'active' => $i === $page,
                ];
            }
            
            // Next
            $links[] = [
                'url' => $page < $lastPage ? url()->current() . '?' . http_build_query(array_merge($request->except('page'), ['page' => $page + 1])) : null,
                'label' => 'Next &raquo;',
                'active' => false,
            ];

            $leaderboard = [
                'data' => $paginatedData,
                'links' => $links,
                'total' => $total,
                'from' => ($page - 1) * $perPage + 1,
                'to' => min($page * $perPage, $total),
                'current_page' => $page,
                'last_page' => $lastPage,
            ];

            // Get top 10 untuk modal (with same filters and X count)
            $top10Results = $sortedResults->take(10);
            
            $top10 = $top10Results->map(function ($item, $index) {
                $item->rank = $index + 1;
                return $item;
            });

            // Statistics (with filters applied)
            $stats = [
                'total_players' => $sortedResults->count(),
                'highest_score' => $sortedResults->max('total_score') ?? 0,
                'average_score' => round($sortedResults->avg('total_score') ?? 0, 0),
            ];

            // Get available rounds untuk filter dropdown
            $availableRounds = PlayerEndTotal::select('round_name')
                ->distinct()
                ->whereNotNull('round_name')
                ->orderBy('round_name')
                ->pluck('round_name')
                ->toArray();

            // Tambahkan 'all' di awal
            array_unshift($availableRounds, 'all');

            // Get available categories untuk filter dropdown
            $availableCategories = PlayerEndTotal::select('bow_category')
                ->distinct()
                ->whereNotNull('bow_category')
                ->orderBy('bow_category')
                ->get()
                ->map(function ($item) {
                    return [
                        'value' => $item->bow_category,
                        'label' => $this->getBowCategoryLabel($item->bow_category)
                    ];
                })
                ->toArray();

            // Get available genders
            $availableGenders = [
                ['value' => 'male', 'label' => 'Laki-laki'],
                ['value' => 'female', 'label' => 'Perempuan']
            ];

            return Inertia::render('Leaderboard', [
                'leaderboard' => $leaderboard,
                'top10' => $top10,
                'stats' => $stats,
                'availableRounds' => $availableRounds,
                'availableCategories' => $availableCategories,
                'availableGenders' => $availableGenders,
                'filters' => [
                    'round' => $roundFilter,
                    'category' => $categoryFilter,
                    'gender' => $genderFilter,
                ],
            ]);

        } catch (\Exception $e) {
            Log::error('Error loading leaderboard: ' . $e->getMessage(), [
                'trace' => $e->getTraceAsString()
            ]);

            return Inertia::render('Leaderboard', [
                'leaderboard' => ['data' => [], 'links' => []],
                'top10' => [],
                'stats' => [
                    'total_players' => 0,
                    'highest_score' => 0,
                    'average_score' => 0,
                ],
                'availableRounds' => ['all'],
                'availableCategories' => [],
                'availableGenders' => [],
                'filters' => [
                    'round' => 'all',
                    'category' => '',
                    'gender' => '',
                ],
                'error' => 'Failed to load leaderboard data',
            ]);
        }
    }

    /**
     * Get bow category label from code
     */
    private function getBowCategoryLabel($code)
    {
        $categories = [
            'compound-target' => 'Compound - Target',
            'compound-hunting' => 'Compound - Hunting',
            'recurve-wooden' => 'Recurve - Wooden',
            'recurve-olympic' => 'Recurve - Olympic',
            'recurve-hunting' => 'Recurve - Hunting',
            'recurve-barebow' => 'Recurve - Barebow',
            'recurve-recreational' => 'Recurve - Recreational',
            'traditional-horsebow' => 'Traditional - Horsebow',
            'traditional-jemparing' => 'Traditional - Jemparing',
        ];

        return $categories[$code] ?? ucwords(str_replace('-', ' ', $code));
    }

    /**
     * API endpoint to get leaderboard data (for external use)
     */
    public function getLeaderboardData(Request $request)
    {
        try {
            $roundFilter = $request->get('round', 'all');
            $categoryFilter = $request->get('category', '');
            $genderFilter = $request->get('gender', '');
            $limit = $request->get('limit', 10);

            $query = PlayerEndTotal::select(
                'player_end_totals.registration_id',
                'player_end_totals.player_name',
                'player_end_totals.unique_code',
                'player_end_totals.club',
                'player_end_totals.bow_category',
                'player_end_totals.round_name',
                'registrations.gender',
                DB::raw('MAX(running_total) as total_score'),
                DB::raw('COUNT(DISTINCT end_number) as total_ends')
            )
            ->join('registrations', 'player_end_totals.registration_id', '=', 'registrations.id')
            ->groupBy(
                'player_end_totals.registration_id',
                'player_end_totals.player_name',
                'player_end_totals.unique_code',
                'player_end_totals.club',
                'player_end_totals.bow_category',
                'player_end_totals.round_name',
                'registrations.gender'
            );

            if ($roundFilter && $roundFilter !== 'all') {
                $query->where('player_end_totals.round_name', $roundFilter);
            }

            if ($categoryFilter) {
                $query->where('player_end_totals.bow_category', $categoryFilter);
            }

            if ($genderFilter) {
                $query->where('registrations.gender', $genderFilter);
            }

            $results = $query->get();

            // Add X count for tiebreaker
            foreach ($results as $result) {
                $xCount = PlayerScore::where('registration_id', $result->registration_id)
                    ->where('round_name', $result->round_name)
                    ->where('score_value', 'X')
                    ->count();
                
                $result->x_count = $xCount;
            }

            // Sort by score DESC, then X count DESC
            $sortedResults = $results->sortByDesc(function($item) {
                return [$item->total_score, $item->x_count];
            })->take($limit)->values();

            $data = $sortedResults->map(function ($item, $index) {
                $item->rank = $index + 1;
                $item->bow_category_label = $this->getBowCategoryLabel($item->bow_category);
                return $item;
            });

            return response()->json([
                'success' => true,
                'data' => $data,
                'filters' => [
                    'round' => $roundFilter,
                    'category' => $categoryFilter,
                    'gender' => $genderFilter,
                ],
            ]);

        } catch (\Exception $e) {
            Log::error('Error getting leaderboard data: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to get leaderboard data',
                'error' => $e->getMessage(),
            ], 500);
        }
    }
}
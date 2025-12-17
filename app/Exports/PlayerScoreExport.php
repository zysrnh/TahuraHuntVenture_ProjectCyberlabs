<?php

namespace App\Exports;

use App\Models\PlayerEndTotal;
use App\Models\PlayerScore;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use Maatwebsite\Excel\Concerns\WithTitle;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;
use PhpOffice\PhpSpreadsheet\Style\Fill;
use PhpOffice\PhpSpreadsheet\Style\Border;
use PhpOffice\PhpSpreadsheet\Style\Alignment;


/**
 * Export detail score per player (seperti tabel history)
 */
class PlayerScoreDetailedExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths, WithTitle
{
    protected $registrationId;
    protected $roundName;
    protected $playerName;
    protected Collection $collection;

    public function __construct($registrationId, $roundName, $playerName = null)
    {
        $this->registrationId = $registrationId;
        $this->roundName = $roundName;
        $this->playerName = $playerName;
        
        // Load data saat konstruktor
        $this->loadData();
    }

    protected function loadData()
    {
        $ends = PlayerEndTotal::where('registration_id', $this->registrationId)
            ->where('round_name', $this->roundName)
            ->orderBy('end_number')
            ->get();

        $scores = PlayerScore::where('registration_id', $this->registrationId)
            ->where('round_name', $this->roundName)
            ->orderBy('end_number')
            ->orderBy('arrow_number')
            ->get()
            ->groupBy('end_number');

        $data = collect();

        foreach ($ends as $end) {
            $arrows = $scores->get($end->end_number, collect());
            
            $data->push((object)[
                'end_number' => $end->end_number,
                'arrow1' => $arrows->get(0)->score_value ?? '-',
                'arrow2' => $arrows->get(1)->score_value ?? '-',
                'end_total' => $end->end_total,
                'running_total' => $end->running_total,
            ]);
        }

        $this->collection = $data;
    }

    public function collection()
    {
        return $this->collection;
    }

    public function headings(): array
    {
        return [
            'End',
            'Arrow 1',
            'Arrow 2',
            'End Total',
            'Running Total',
        ];
    }

    public function map($row): array
    {
        return [
            $row->end_number,
            $row->arrow1,
            $row->arrow2,
            $row->end_total,
            $row->running_total,
        ];
    }

    public function styles(Worksheet $sheet)
    {
        // Header style
        $sheet->getStyle('A1:E1')->applyFromArray([
            'font' => [
                'bold' => true,
                'size' => 12,
                'color' => ['rgb' => 'FFFFFF'],
            ],
            'fill' => [
                'fillType' => Fill::FILL_SOLID,
                'startColor' => ['rgb' => '4472C4'],
            ],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical' => Alignment::VERTICAL_CENTER,
            ],
        ]);

        $lastRow = $sheet->getHighestRow();
        
        // All data alignment
        $sheet->getStyle('A2:E' . $lastRow)->applyFromArray([
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical' => Alignment::VERTICAL_CENTER,
            ],
        ]);

        return [];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 10,  // End
            'B' => 12,  // Arrow 1
            'C' => 12,  // Arrow 2
            'D' => 15,  // End Total
            'E' => 18,  // Running Total
        ];
    }

    public function title(): string
    {
        return 'Score Detail';
    }
}

/**
 * Export summary score per player
 */
class PlayerScoreSummaryExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths, WithTitle
{
    protected $registrationId;
    protected $roundName;
    protected Collection $collection;

    public function __construct($registrationId, $roundName)
    {
        $this->registrationId = $registrationId;
        $this->roundName = $roundName;
        
        // Load data saat konstruktor
        $this->loadData();
    }

    protected function loadData()
    {
        $player = PlayerEndTotal::where('registration_id', $this->registrationId)
            ->where('round_name', $this->roundName)
            ->first();

        $totalScore = PlayerEndTotal::where('registration_id', $this->registrationId)
            ->where('round_name', $this->roundName)
            ->max('running_total');

        $completedEnds = PlayerEndTotal::where('registration_id', $this->registrationId)
            ->where('round_name', $this->roundName)
            ->distinct('end_number')
            ->count('end_number');

        $totalX = PlayerScore::where('registration_id', $this->registrationId)
            ->where('round_name', $this->roundName)
            ->where('score_value', 'X')
            ->count();

        $total10 = PlayerScore::where('registration_id', $this->registrationId)
            ->where('round_name', $this->roundName)
            ->where('score_value', '10')
            ->count();

        $this->collection = collect([(object)[
            'player_name' => $player->player_name ?? '-',
            'unique_code' => $player->unique_code ?? '-',
            'club' => $player->club ?? '-',
            'bow_category' => $player->bow_category ?? '-',
            'round_name' => $this->roundName,
            'completed_ends' => $completedEnds,
            'total_score' => $totalScore ?? 0,
            'total_x' => $totalX,
            'total_10' => $total10,
        ]]);
    }

    public function collection()
    {
        return $this->collection;
    }

    public function headings(): array
    {
        return [
            'Nama Peserta',
            'Kode Unik',
            'Club',
            'Kategori Busur',
            'Round',
            'Ends Selesai',
            'Total Score',
            'Total X',
            'Total 10',
        ];
    }

    public function map($row): array
    {
        return [
            $row->player_name,
            $row->unique_code,
            $row->club,
            $this->formatBowCategory($row->bow_category),
            $row->round_name,
            $row->completed_ends . ' / 12',
            $row->total_score,
            $row->total_x,
            $row->total_10,
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => [
                    'bold' => true,
                    'size' => 12,
                    'color' => ['rgb' => 'FFFFFF'],
                ],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '4472C4'],
                ],
            ],
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 25,  // Nama Peserta
            'B' => 12,  // Kode Unik
            'C' => 25,  // Club
            'D' => 25,  // Kategori Busur
            'E' => 15,  // Round
            'F' => 15,  // Ends Selesai
            'G' => 15,  // Total Score
            'H' => 12,  // Total X
            'I' => 12,  // Total 10
        ];
    }

    public function title(): string
    {
        return 'Summary';
    }

    protected function formatBowCategory($category)
    {
        return match ($category) {
            'compound-target' => 'Compound - Target',
            'compound-hunting' => 'Compound - Hunting',
            'recurve-wooden' => 'Recurve - Wooden',
            'recurve-olympic' => 'Recurve - Olympic',
            'recurve-hunting' => 'Recurve - Hunting',
            'recurve-barebow' => 'Recurve - Barebow',
            'recurve-recreational' => 'Recurve - Recreational',
            'traditional-horsebow' => 'Traditional - Horsebow',
            'traditional-jemparing' => 'Traditional - Jemparing',
            default => ucfirst(str_replace('-', ' ', $category)),
        };
    }
}

/**
 * Export semua player dalam satu round (detailed format)
 */
class AllPlayersDetailedExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths, WithTitle
{
    protected $roundName;
    protected $bowCategory;
    protected Collection $collection;

    public function __construct($roundName, $bowCategory = null)
    {
        $this->roundName = $roundName;
        $this->bowCategory = $bowCategory;
        
        // Load data saat konstruktor
        $this->loadData();
    }

    protected function loadData()
    {
        $query = PlayerEndTotal::query()
            ->select([
                'registration_id',
                'player_name',
                'unique_code',
                'club',
                'bow_category',
                DB::raw('MAX(running_total) as total_score'),
            ])
            ->where('round_name', $this->roundName)
            ->groupBy(['registration_id', 'player_name', 'unique_code', 'club', 'bow_category'])
            ->orderBy('total_score', 'desc');

        if ($this->bowCategory) {
            $query->where('bow_category', $this->bowCategory);
        }

        $players = $query->get();
        $data = collect();

        foreach ($players as $index => $player) {
            $ends = PlayerEndTotal::where('registration_id', $player->registration_id)
                ->where('round_name', $this->roundName)
                ->orderBy('end_number')
                ->get();

            $scores = PlayerScore::where('registration_id', $player->registration_id)
                ->where('round_name', $this->roundName)
                ->orderBy('end_number')
                ->orderBy('arrow_number')
                ->get()
                ->groupBy('end_number');

            // Add player header
            $data->push((object)[
                'type' => 'header',
                'rank' => $index + 1,
                'player_name' => $player->player_name,
                'unique_code' => $player->unique_code,
                'total_score' => $player->total_score,
            ]);

            // Add score rows
            foreach ($ends as $end) {
                $arrows = $scores->get($end->end_number, collect());
                
                $data->push((object)[
                    'type' => 'score',
                    'end_number' => $end->end_number,
                    'arrow1' => $arrows->get(0)->score_value ?? '-',
                    'arrow2' => $arrows->get(1)->score_value ?? '-',
                    'end_total' => $end->end_total,
                    'running_total' => $end->running_total,
                ]);
            }

            // Add separator
            $data->push((object)['type' => 'separator']);
        }

        $this->collection = $data;
    }

    public function collection()
    {
        return $this->collection;
    }

    public function headings(): array
    {
        return [
            'Rank / End',
            'Player / Arrow 1',
            'Code / Arrow 2',
            'Total / End Total',
            'Running Total',
        ];
    }

    public function map($row): array
    {
        if ($row->type === 'header') {
            return [
                'RANK #' . $row->rank,
                $row->player_name,
                '[' . $row->unique_code . ']',
                'Total: ' . $row->total_score,
                '',
            ];
        } elseif ($row->type === 'score') {
            return [
                $row->end_number,
                $row->arrow1,
                $row->arrow2,
                $row->end_total,
                $row->running_total,
            ];
        } else {
            return ['', '', '', '', ''];
        }
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => [
                    'bold' => true,
                    'size' => 12,
                    'color' => ['rgb' => 'FFFFFF'],
                ],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '4472C4'],
                ],
            ],
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 15,  // Rank / End
            'B' => 30,  // Player / Arrow 1
            'C' => 20,  // Code / Arrow 2
            'D' => 20,  // Total / End Total
            'E' => 18,  // Running Total
        ];
    }

    public function title(): string
    {
        return 'All Players Detail';
    }
}

/**
 * Export semua player dalam satu round (summary format)
 */
/**
 * Export semua player dalam satu round (summary format)
 */
class AllPlayersSummaryExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths, WithTitle
{
    protected $roundName;
    protected $bowCategory;
    protected Collection $collection;

    public function __construct($roundName, $bowCategory = null)
    {
        $this->roundName = $roundName;
        $this->bowCategory = $bowCategory;
        
        // Load data saat konstruktor
        $this->loadData();
    }

    protected function loadData()
    {
        $query = PlayerEndTotal::query()
            ->select([
                'registration_id',
                'player_name',
                'unique_code',
                'club',
                'bow_category',
                DB::raw('MAX(running_total) as total_score'),
                DB::raw('COUNT(DISTINCT end_number) as completed_ends'),
            ])
            ->where('round_name', $this->roundName)
            ->groupBy(['registration_id', 'player_name', 'unique_code', 'club', 'bow_category']);

        if ($this->bowCategory) {
            $query->where('bow_category', $this->bowCategory);
        }

        $players = $query->orderBy('total_score', 'desc')->get();
        $data = collect();

        foreach ($players as $index => $player) {
            $totalX = PlayerScore::where('registration_id', $player->registration_id)
                ->where('round_name', $this->roundName)
                ->where('score_value', 'X')
                ->count();

            $total10 = PlayerScore::where('registration_id', $player->registration_id)
                ->where('round_name', $this->roundName)
                ->where('score_value', '10')
                ->count();

            $data->push((object)[
                'rank' => $index + 1,
                'player_name' => $player->player_name,
                'unique_code' => $player->unique_code,
                'club' => $player->club,
                'bow_category' => $player->bow_category,
                'completed_ends' => $player->completed_ends,
                'total_score' => $player->total_score,
                'total_x' => $totalX,
                'total_10' => $total10,
            ]);
        }

        $this->collection = $data;
    }

    public function collection()
    {
        return $this->collection;
    }

    public function headings(): array
    {
        return [
            'Rank',
            'Nama Peserta',
            'Kode Unik',
            'Club',
            'Kategori Busur',
            'Ends Selesai',
            'Total Score',
            'Total X',
            'Total 10',
        ];
    }

    public function map($row): array
    {
        return [
            $row->rank,
            $row->player_name,
            $row->unique_code,
            $row->club,
            $this->formatBowCategory($row->bow_category),
            $row->completed_ends . ' / 12',
            $row->total_score,
            $row->total_x,
            $row->total_10,
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => [
                    'bold' => true,
                    'size' => 12,
                    'color' => ['rgb' => 'FFFFFF'],
                ],
                'fill' => [
                    'fillType' => Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '4472C4'],
                ],
            ],
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 8,   // Rank
            'B' => 25,  // Nama Peserta
            'C' => 12,  // Kode Unik
            'D' => 25,  // Club
            'E' => 25,  // Kategori Busur
            'F' => 15,  // Ends Selesai
            'G' => 15,  // Total Score
            'H' => 12,  // Total X
            'I' => 12,  // Total 10
        ];
    }

    public function title(): string
    {
        return 'All Players Summary';
    }

    protected function formatBowCategory($category)
    {
        return match ($category) {
            'compound-target' => 'Compound - Target',
            'compound-hunting' => 'Compound - Hunting',
            'recurve-wooden' => 'Recurve - Wooden',
            'recurve-olympic' => 'Recurve - Olympic',
            'recurve-hunting' => 'Recurve - Hunting',
            'recurve-barebow' => 'Recurve - Barebow',
            'recurve-recreational' => 'Recurve - Recreational',
            'traditional-horsebow' => 'Traditional - Horsebow',
            'traditional-jemparing' => 'Traditional - Jemparing',
            default => ucfirst(str_replace('-', ' ', $category)),
        };
    }
}

/**
 * Export semua player dengan SEMUA round mereka (multi-round summary)
 */
class AllPlayersAllRoundsExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths, WithTitle
{
    protected $bowCategory;
    protected Collection $collection;
    protected array $rounds;

    public function __construct($bowCategory = null)
    {
        $this->bowCategory = $bowCategory;
        
        // Load data saat konstruktor
        $this->loadData();
    }

    protected function loadData()
    {
        // Ambil semua round yang ada
        $this->rounds = PlayerEndTotal::query()
            ->select('round_name')
            ->distinct()
            ->whereNotNull('round_name')
            ->orderBy('round_name')
            ->pluck('round_name')
            ->toArray();

        // Query base untuk semua player
        $query = PlayerEndTotal::query()
            ->select([
                'registration_id',
                'player_name',
                'unique_code',
                'club',
                'bow_category',
            ])
            ->groupBy(['registration_id', 'player_name', 'unique_code', 'club', 'bow_category']);

        if ($this->bowCategory) {
            $query->where('bow_category', $this->bowCategory);
        }

        $players = $query->get();
        $data = collect();

        foreach ($players as $player) {
            $playerData = (object)[
                'player_name' => $player->player_name,
                'unique_code' => $player->unique_code,
                'club' => $player->club,
                'bow_category' => $player->bow_category,
                'rounds' => [],
                'total_score_all_rounds' => 0,
            ];

            // Ambil score untuk setiap round
            foreach ($this->rounds as $round) {
                $roundData = PlayerEndTotal::where('registration_id', $player->registration_id)
                    ->where('round_name', $round)
                    ->selectRaw('MAX(running_total) as total_score')
                    ->selectRaw('COUNT(DISTINCT end_number) as completed_ends')
                    ->first();

                $score = $roundData->total_score ?? 0;
                $completedEnds = $roundData->completed_ends ?? 0;

                $playerData->rounds[$round] = [
                    'score' => $score,
                    'completed_ends' => $completedEnds,
                ];

                $playerData->total_score_all_rounds += $score;
            }

            $data->push($playerData);
        }

        // Sort by total score descending
        $this->collection = $data->sortByDesc('total_score_all_rounds')->values();
    }

    public function collection()
    {
        return $this->collection;
    }

    public function headings(): array
    {
        $baseHeadings = [
            'Rank',
            'Nama Peserta',
            'Kode Unik',
            'Club',
            'Kategori Busur',
        ];

        // Tambahkan heading untuk setiap round
        foreach ($this->rounds as $round) {
            $baseHeadings[] = $round . ' (Score)';
            $baseHeadings[] = $round . ' (Ends)';
        }

        $baseHeadings[] = 'Total Semua Round';

        return $baseHeadings;
    }

    public function map($row): array
    {
        static $rank = 0;
        $rank++;

        $mappedData = [
            $rank,
            $row->player_name,
            $row->unique_code,
            $row->club,
            $this->formatBowCategory($row->bow_category),
        ];

        // Tambahkan data untuk setiap round
        foreach ($this->rounds as $round) {
            $roundData = $row->rounds[$round] ?? ['score' => 0, 'completed_ends' => 0];
            $mappedData[] = $roundData['score'];
            $mappedData[] = $roundData['completed_ends'] . ' / 12';
        }

        $mappedData[] = $row->total_score_all_rounds;

        return $mappedData;
    }

    public function styles(Worksheet $sheet)
    {
        $lastColumn = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex(5 + (count($this->rounds) * 2) + 1);
        
        // Header style
        $sheet->getStyle('A1:' . $lastColumn . '1')->applyFromArray([
            'font' => [
                'bold' => true,
                'size' => 12,
                'color' => ['rgb' => 'FFFFFF'],
            ],
            'fill' => [
                'fillType' => Fill::FILL_SOLID,
                'startColor' => ['rgb' => '4472C4'],
            ],
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical' => Alignment::VERTICAL_CENTER,
            ],
        ]);

        $lastRow = $sheet->getHighestRow();
        
        // Center align all data
        $sheet->getStyle('A2:' . $lastColumn . $lastRow)->applyFromArray([
            'alignment' => [
                'horizontal' => Alignment::HORIZONTAL_CENTER,
                'vertical' => Alignment::VERTICAL_CENTER,
            ],
        ]);

        // Bold dan highlight untuk kolom total
        $totalColumn = \PhpOffice\PhpSpreadsheet\Cell\Coordinate::stringFromColumnIndex(5 + (count($this->rounds) * 2) + 1);
        $sheet->getStyle($totalColumn . '2:' . $totalColumn . $lastRow)->applyFromArray([
            'font' => ['bold' => true],
            'fill' => [
                'fillType' => Fill::FILL_SOLID,
                'startColor' => ['rgb' => 'E7E6E6'],
            ],
        ]);

        return [];
    }

    public function columnWidths(): array
    {
        $widths = [
            'A' => 8,   // Rank
            'B' => 25,  // Nama Peserta
            'C' => 12,  // Kode Unik
            'D' => 25,  // Club
            'E' => 25,  // Kategori Busur
        ];

        // Set width untuk setiap round (score + ends)
        $column = 'F';
        foreach ($this->rounds as $round) {
            $widths[$column] = 15; // Score
            $column++;
            $widths[$column] = 12; // Ends
            $column++;
        }

        $widths[$column] = 18; // Total Semua Round

        return $widths;
    }

    public function title(): string
    {
        return 'All Rounds Summary';
    }

    protected function formatBowCategory($category)
    {
        return match ($category) {
            'compound-target' => 'Compound - Target',
            'compound-hunting' => 'Compound - Hunting',
            'recurve-wooden' => 'Recurve - Wooden',
            'recurve-olympic' => 'Recurve - Olympic',
            'recurve-hunting' => 'Recurve - Hunting',
            'recurve-barebow' => 'Recurve - Barebow',
            'recurve-recreational' => 'Recurve - Recreational',
            'traditional-horsebow' => 'Traditional - Horsebow',
            'traditional-jemparing' => 'Traditional - Jemparing',
            default => ucfirst(str_replace('-', ' ', $category)),
        };
    }
}
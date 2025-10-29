<?php

namespace App\Filament\Admin\Resources\PlayerScoreResource\Pages;

use App\Filament\Admin\Resources\PlayerScoreResource;
use App\Models\PlayerScore;
use App\Models\PlayerEndTotal;
use App\Models\Registration;
use Filament\Infolists\Components\Grid;
use Filament\Infolists\Components\Section;
use Filament\Infolists\Components\TextEntry;
use Filament\Infolists\Infolist;
use Filament\Resources\Pages\ViewRecord;

class ViewPlayerScore extends ViewRecord
{
    protected static string $resource = PlayerScoreResource::class;

    public ?\Illuminate\Database\Eloquent\Model $customRecord = null;

    // Override mount untuk skip model loading otomatis
    public function mount($record): void
    {
        // Ambil model berdasarkan registration_id
        $this->customRecord = PlayerEndTotal::where('registration_id', $record)->first();
        
        // Set record dengan model yang ditemukan atau buat dummy
        if ($this->customRecord) {
            $this->record = $this->customRecord;
        } else {
            // Buat instance baru dengan registration_id
            $this->record = new PlayerEndTotal(['registration_id' => $record]);
        }
    }

    public function infolist(Infolist $infolist): Infolist
    {
        // Ambil registration_id dari record
        $registrationId = $this->record->registration_id ?? $this->record;
        $roundName = request()->query('round', 'Qualification Round');

        // Ambil data registration berdasarkan registration_id
        $registration = Registration::find($registrationId);

        $ends = PlayerEndTotal::where('registration_id', $registrationId)
            ->where('round_name', $roundName)
            ->orderBy('end_number')
            ->get();

        $detailedScores = PlayerScore::where('registration_id', $registrationId)
            ->where('round_name', $roundName)
            ->orderBy('end_number')
            ->orderBy('arrow_number')
            ->get()
            ->groupBy('end_number');

        // Hitung total X dan 10
        $allScores = PlayerScore::where('registration_id', $registrationId)
            ->where('round_name', $roundName)
            ->get();
            
        $totalX = $allScores->where('score_value', 'X')->count();
        $total10 = $allScores->where('score_value', '10')->count();

        return $infolist
            ->state([
                'name' => $registration->name ?? '-',
                'unique_code' => $registration->unique_code ?? '-',
                'club' => $registration->club ?? '-',
                'bow_category' => $registration->bow_category ?? '-',
                'round_name' => $roundName,
                'total_score' => $ends->max('running_total') ?? 0,
                'completed_ends' => $ends->count(),
                'total_x' => $totalX,
                'total_10' => $total10,
            ])
            ->schema([
                Section::make('Informasi Peserta')
                    ->schema([
                        Grid::make(4)
                            ->schema([
                                TextEntry::make('name')
                                    ->label('Nama')
                                    ->weight('bold')
                                    ->size(TextEntry\TextEntrySize::Large),
                                TextEntry::make('unique_code')
                                    ->label('Kode Unik')
                                    ->badge()
                                    ->color('success'),
                                TextEntry::make('club')
                                    ->label('Club'),
                                TextEntry::make('bow_category')
                                    ->label('Kategori')
                                    ->badge()
                                    ->formatStateUsing(fn ($state) => ucfirst($state))
                                    ->color(fn ($state) => match($state) {
                                        'compound' => 'info',
                                        'recurve' => 'primary',
                                        'horsebow' => 'warning',
                                        default => 'gray',
                                    }),
                            ]),
                    ]),

                Section::make('Ringkasan Score')
                    ->schema([
                        Grid::make(5)
                            ->schema([
                                TextEntry::make('round_name')
                                    ->label('Round')
                                    ->badge()
                                    ->color('primary'),
                                TextEntry::make('completed_ends')
                                    ->label('Ends Selesai')
                                    ->suffix(' / 6')
                                    ->badge()
                                    ->color(fn ($state) => $state >= 6 ? 'success' : 'warning'),
                                TextEntry::make('total_score')
                                    ->label('Total Score')
                                    ->weight('bold')
                                    ->size(TextEntry\TextEntrySize::Large)
                                    ->color('success'),
                                TextEntry::make('total_x')
                                    ->label('Total X')
                                    ->badge()
                                    ->color('warning'),
                                TextEntry::make('total_10')
                                    ->label('Total 10')
                                    ->badge()
                                    ->color('info'),
                            ]),
                    ]),

                Section::make('Detail Score Per End')
                    ->schema([
                        Grid::make(1)
                            ->schema(
                                collect(range(1, 6))->map(function ($endNumber) use ($ends, $detailedScores) {
                                    $end = $ends->firstWhere('end_number', $endNumber);
                                    $arrows = $detailedScores->get($endNumber);
                                    
                                    if (!$end) {
                                        return Section::make("End {$endNumber}")
                                            ->description("Belum ada data")
                                            ->schema([
                                                TextEntry::make("end_{$endNumber}_empty")
                                                    ->label('')
                                                    ->state('Belum diisi')
                                                    ->color('gray'),
                                            ])
                                            ->collapsible()
                                            ->collapsed();
                                    }

                                    $arrowsDisplay = $arrows ? $arrows->map(function ($arrow) {
                                        $score = $arrow->arrow_score ?? $arrow->score;
                                        $color = match(true) {
                                            $score === 'X' => '🟡',
                                            $score == 10 => '🟡',
                                            $score >= 9 => '🟡',
                                            $score >= 7 => '🔴',
                                            $score >= 5 => '🔵',
                                            default => '⚪',
                                        };
                                        return "{$color} {$score}";
                                    })->implode('  ') : '-';

                                    return Section::make("End {$endNumber}")
                                        ->description("{$end->distance}m - Score: {$end->end_total} (Running: {$end->running_total})")
                                        ->schema([
                                            Grid::make(3)
                                                ->schema([
                                                    TextEntry::make("end_{$endNumber}_arrows")
                                                        ->label('Arrows')
                                                        ->state($arrowsDisplay)
                                                        ->html()
                                                        ->columnSpan(2),
                                                    TextEntry::make("end_{$endNumber}_score")
                                                        ->label('End Total')
                                                        ->state($end->end_total)
                                                        ->weight('bold')
                                                        ->size(TextEntry\TextEntrySize::Large)
                                                        ->color('success'),
                                                ]),
                                        ])
                                        ->collapsible()
                                        ->collapsed(false);
                                })->toArray()
                            ),
                    ]),
            ]);
    }
}
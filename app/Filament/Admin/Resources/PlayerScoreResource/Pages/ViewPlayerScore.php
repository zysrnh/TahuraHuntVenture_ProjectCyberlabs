<?php

namespace App\Filament\Admin\Resources\PlayerScoreResource\Pages;

use App\Filament\Admin\Resources\PlayerScoreResource;
use App\Models\PlayerScore;
use App\Models\PlayerEndTotal;
use Filament\Infolists\Components\Grid;
use Filament\Infolists\Components\Section;
use Filament\Infolists\Components\TextEntry;
use Filament\Infolists\Infolist;
use Filament\Resources\Pages\ViewRecord;
use Filament\Actions\Action;
use Filament\Forms\Components\TextInput;
use Filament\Notifications\Notification;
use Illuminate\Support\Facades\DB;
use Livewire\Attributes\On;

class ViewPlayerScore extends ViewRecord
{
    protected static string $resource = PlayerScoreResource::class;

    public function mount(int|string $record): void
    {
        // $record adalah id dari grouped query (MIN(id))
        $roundName = request()->query('round');
        $registrationId = request()->query('registration_id') ?? request()->route('record');
        
        if (!$roundName && !$registrationId) {
            // Jika dipanggil dengan ID biasa, cari registration_id nya
            $playerEnd = PlayerEndTotal::find($record);
            if ($playerEnd) {
                $registrationId = $playerEnd->registration_id;
                $roundName = $playerEnd->round_name;
            }
        }

        // Query dengan GROUP BY yang SAMA PERSIS dengan PlayerScoreResource
        $query = PlayerEndTotal::query()
            ->select([
                DB::raw('MIN(id) as id'),
                'registration_id',
                'player_name',
                'unique_code',
                'club',
                'bow_category',
                'round_name',
                DB::raw('MAX(running_total) as total_score'),
                DB::raw('COUNT(DISTINCT end_number) as completed_ends'),
                DB::raw('MAX(updated_at) as last_updated'),
            ])
            ->groupBy([
                'registration_id',
                'player_name',
                'unique_code',
                'club',
                'bow_category',
                'round_name'
            ]);

        if ($registrationId && $roundName) {
            $query->where('registration_id', $registrationId)
                  ->where('round_name', $roundName);
        } else {
            // Fallback: gunakan id
            $query->havingRaw('MIN(id) = ?', [$record]);
        }

        $this->record = $query->firstOrFail();
        
        // Set authorization
        static::authorizeResourceAccess();
    }

    #[On('refresh-data')]
    public function refreshData(): void
    {
        // Refresh record data
        $this->mount($this->record->id);
    }

    public function infolist(Infolist $infolist): Infolist
    {
        $registrationId = $this->record->registration_id;
        $roundName = $this->record->round_name;
        
        // Variable untuk digunakan di dalam closure
        $regId = $registrationId;
        $rName = $roundName;

        // Ambil semua ends untuk detail per end
        $ends = PlayerEndTotal::where('registration_id', $registrationId)
            ->where('round_name', $roundName)
            ->orderBy('end_number')
            ->get();

        // Ambil detail scores per arrow
        $detailedScores = PlayerScore::where('registration_id', $registrationId)
            ->where('round_name', $roundName)
            ->orderBy('end_number')
            ->orderBy('arrow_number')
            ->get()
            ->groupBy('end_number');

        // Hitung total X dan 10
        $totalX = PlayerScore::where('registration_id', $registrationId)
            ->where('round_name', $roundName)
            ->where('score_value', 'X')
            ->count();
            
        $total10 = PlayerScore::where('registration_id', $registrationId)
            ->where('round_name', $roundName)
            ->where('score_value', '10')
            ->count();

        // Total ends yang tersedia untuk round ini
        $totalEnds = 12;

        return $infolist
            ->state([
                'name' => $this->record->player_name,
                'unique_code' => $this->record->unique_code,
                'club' => $this->record->club,
                'bow_category' => $this->record->bow_category,
                'round_name' => $this->record->round_name,
                'total_score' => $this->record->total_score ?? 0,
                'completed_ends' => $this->record->completed_ends ?? 0,
                'total_ends' => $totalEnds,
                'total_x' => $totalX,
                'total_10' => $total10,
                'last_updated' => $this->record->last_updated,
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
                                    ->color('success')
                                    ->copyable(),
                                TextEntry::make('club')
                                    ->label('Club'),
                                TextEntry::make('bow_category')
                                    ->label('Kategori')
                                    ->badge()
                                    ->formatStateUsing(fn (?string $state): string => match ($state) {
                                        'compound-target' => 'Compound - Target',
                                        'compound-hunting' => 'Compound - Hunting',
                                        'recurve-wooden' => 'Recurve - Wooden',
                                        'recurve-olympic' => 'Recurve - Olympic',
                                        'recurve-hunting' => 'Recurve - Hunting',
                                        'recurve-barebow' => 'Recurve - Barebow',
                                        'recurve-recreational' => 'Recurve - Recreational',
                                        'traditional-horsebow' => 'Traditional - Horsebow',
                                        'traditional-jemparing' => 'Traditional - Jemparing',
                                        default => $state ? ucfirst(str_replace('-', ' ', $state)) : '-',
                                    })
                                    ->color(fn (?string $state): string => match (true) {
                                        str_starts_with($state ?? '', 'compound') => 'info',
                                        str_starts_with($state ?? '', 'recurve') => 'primary',
                                        str_starts_with($state ?? '', 'traditional') => 'warning',
                                        default => 'gray',
                                    }),
                            ]),
                    ]),

                Section::make('Ringkasan Score')
                    ->schema([
                        Grid::make(6)
                            ->schema([
                                TextEntry::make('round_name')
                                    ->label('Round')
                                    ->badge()
                                    ->color('primary'),
                                TextEntry::make('completed_ends')
                                    ->label('Ends Selesai')
                                    ->formatStateUsing(fn ($state, $record) => 
                                        "{$state} / {$record['total_ends']}"
                                    )
                                    ->badge()
                                    ->color(fn ($state, $record) => 
                                        $state >= $record['total_ends'] ? 'success' : 
                                        ($state >= $record['total_ends'] / 2 ? 'warning' : 'danger')
                                    ),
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
                                TextEntry::make('last_updated')
                                    ->label('Terakhir Update')
                                    ->dateTime('d M Y, H:i')
                                    ->since()
                                    ->badge()
                                    ->color('gray'),
                            ]),
                    ]),

                Section::make('Detail Score Per End')
                    ->description('Klik untuk melihat detail setiap end')
                    ->schema([
                        Grid::make(1)
                            ->schema(
                                collect(range(1, $totalEnds))->map(function ($endNumber) use ($ends, $detailedScores, $regId, $rName) {
                                    $end = $ends->firstWhere('end_number', $endNumber);
                                    $arrows = $detailedScores->get($endNumber);
                                    
                                    if (!$end) {
                                        return Section::make("End {$endNumber}")
                                            ->description("Belum ada data")
                                            ->schema([
                                                TextEntry::make("end_{$endNumber}_empty")
                                                    ->label('')
                                                    ->state('Belum diisi')
                                                    ->color('gray')
                                                    ->icon('heroicon-m-clock'),
                                            ])
                                            ->collapsible()
                                            ->collapsed()
                                            ->compact();
                                    }

                                    $arrowsDisplay = $arrows ? $arrows->map(function ($arrow) {
                                        $score = $arrow->score_value ?? $arrow->arrow_score ?? $arrow->score;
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
                                        ->headerActions([
                                            \Filament\Infolists\Components\Actions\Action::make("edit_end_{$endNumber}")
                                                ->label('Edit')
                                                ->icon('heroicon-m-pencil-square')
                                                ->color('warning')
                                                ->modalHeading("Edit End {$endNumber}")
                                                ->modalDescription("Edit score untuk End {$endNumber}")
                                                ->modalSubmitActionLabel('Simpan Perubahan')
                                                ->form([
                                                    TextInput::make('arrow_1_score')
                                                        ->label('Arrow 1 Score')
                                                        ->numeric()
                                                        ->minValue(0)
                                                        ->maxValue(10)
                                                        ->default($end->arrow_1_score)
                                                        ->required()
                                                        ->helperText('Score harus antara 0-10'),

                                                    TextInput::make('arrow_2_score')
                                                        ->label('Arrow 2 Score')
                                                        ->numeric()
                                                        ->minValue(0)
                                                        ->maxValue(10)
                                                        ->default($end->arrow_2_score)
                                                        ->required()
                                                        ->helperText('Score harus antara 0-10'),

                                                    TextInput::make('time_taken_seconds')
                                                        ->label('Waktu (detik)')
                                                        ->numeric()
                                                        ->minValue(0)
                                                        ->default($end->time_taken_seconds)
                                                        ->helperText('Waktu untuk menyelesaikan end ini (opsional)'),
                                                ])
                                                ->action(function (array $data, $livewire) use ($end, $regId, $rName) {
                                                    try {
                                                        DB::beginTransaction();
                                                        
                                                        $endTotal = $data['arrow_1_score'] + $data['arrow_2_score'];
                                                        
                                                        // Hitung running total dari end sebelumnya
                                                        $previousEnds = PlayerEndTotal::where('registration_id', $regId)
                                                            ->where('round_name', $rName)
                                                            ->where('end_number', '<', $end->end_number)
                                                            ->orderBy('end_number', 'asc')
                                                            ->get();

                                                        $previousTotal = 0;
                                                        foreach ($previousEnds as $prevEnd) {
                                                            $previousTotal += $prevEnd->end_total;
                                                        }
                                                        
                                                        $newRunningTotal = $previousTotal + $endTotal;

                                                        // Update end yang sedang diedit
                                                        $end->update([
                                                            'arrow_1_score' => $data['arrow_1_score'],
                                                            'arrow_2_score' => $data['arrow_2_score'],
                                                            'end_total' => $endTotal,
                                                            'running_total' => $newRunningTotal,
                                                            'time_taken_seconds' => $data['time_taken_seconds'] ?? $end->time_taken_seconds,
                                                        ]);

                                                        // Update running total untuk end-end setelahnya
                                                        $subsequentEnds = PlayerEndTotal::where('registration_id', $regId)
                                                            ->where('round_name', $rName)
                                                            ->where('end_number', '>', $end->end_number)
                                                            ->orderBy('end_number', 'asc')
                                                            ->get();

                                                        $cumulativeTotal = $newRunningTotal;
                                                        foreach ($subsequentEnds as $subEnd) {
                                                            $cumulativeTotal += $subEnd->end_total;
                                                            $subEnd->update(['running_total' => $cumulativeTotal]);
                                                        }

                                                        DB::commit();

                                                        Notification::make()
                                                            ->title('Score Berhasil Diupdate')
                                                            ->body("End {$end->end_number} berhasil diperbarui! End Total: {$endTotal}, Running Total: {$newRunningTotal}")
                                                            ->success()
                                                            ->duration(5000)
                                                            ->send();

                                                        // Dispatch event untuk refresh data
                                                        $livewire->dispatch('refresh-data');

                                                    } catch (\Exception $e) {
                                                        DB::rollBack();
                                                        
                                                        Notification::make()
                                                            ->title('Gagal Update Score')
                                                            ->body('Terjadi kesalahan: ' . $e->getMessage())
                                                            ->danger()
                                                            ->duration(5000)
                                                            ->send();
                                                    }
                                                }),
                                        ])
                                        ->collapsible()
                                        ->collapsed(false);
                                })->toArray()
                            ),
                    ]),
            ]);
    }

    protected function getHeaderActions(): array
    {
        return [
            Action::make('back')
                ->label('Kembali')
                ->icon('heroicon-m-arrow-left')
                ->url(PlayerScoreResource::getUrl('index'))
                ->color('gray'),
        ];
    }
}
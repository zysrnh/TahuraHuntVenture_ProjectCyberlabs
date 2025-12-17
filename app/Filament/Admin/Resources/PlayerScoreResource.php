<?php

namespace App\Filament\Admin\Resources;

use App\Exports\PlayerScoreDetailedExport;
use App\Exports\PlayerScoreSummaryExport;
use App\Exports\AllPlayersDetailedExport;
use App\Exports\AllPlayersSummaryExport;
use App\Exports\AllPlayersAllRoundsExport;
use App\Filament\Admin\Resources\PlayerScoreResource\Pages;
use App\Models\PlayerEndTotal;
use Filament\Forms\Components\Select;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Actions\Action;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;
use Maatwebsite\Excel\Facades\Excel;
use Filament\Notifications\Notification;

class PlayerScoreResource extends Resource
{
    protected static ?string $model = PlayerEndTotal::class;

    protected static ?string $navigationIcon = 'heroicon-s-trophy';

    protected static ?string $navigationLabel = 'Player Scores';

    protected static ?string $pluralLabel = 'Player Scores';

    protected static ?int $navigationSort = 2;
    protected static ?string $navigationGroup = null;

    public static function table(Table $table): Table
    {
        return $table
            ->query(
                PlayerEndTotal::query()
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
                        DB::raw('MAX(time_taken_seconds) as total_time_seconds'),
                        DB::raw('AVG(time_taken_seconds) as avg_time_per_end'),
                    ])
                    ->groupBy([
                        'registration_id',
                        'player_name',
                        'unique_code',
                        'club',
                        'bow_category',
                        'round_name'
                    ])
            )
            ->columns([
                TextColumn::make('rank')
                    ->label('Rank')
                    ->badge()
                    ->getStateUsing(function ($record, $rowLoop) {
                        return $rowLoop->iteration;
                    })
                    ->color(fn($state): string => match (true) {
                        $state === 1 => 'warning',
                        $state === 2 => 'gray',
                        $state === 3 => 'danger',
                        default => 'primary',
                    })
                    ->icon(fn($state): string => match (true) {
                        $state === 1 => 'heroicon-m-trophy',
                        $state === 2 => 'heroicon-m-trophy',
                        $state === 3 => 'heroicon-m-trophy',
                        default => '',
                    })
                    ->sortable(false),

                TextColumn::make('unique_code')
                    ->label('Kode Unik')
                    ->searchable()
                    ->sortable()
                    ->badge()
                    ->color('success')
                    ->copyable(),

                TextColumn::make('player_name')
                    ->label('Nama Peserta')
                    ->searchable()
                    ->sortable()
                    ->weight('bold')
                    ->wrap(),

                TextColumn::make('club')
                    ->label('Club')
                    ->searchable()
                    ->sortable()
                    ->wrap()
                    ->toggleable(),

                TextColumn::make('bow_category')
                    ->label('Kategori')
                    ->badge()
                    ->color(fn(?string $state): string => match (true) {
                        str_starts_with($state, 'compound') => 'info',
                        str_starts_with($state, 'recurve') => 'primary',
                        str_starts_with($state, 'traditional') => 'warning',
                        default => 'gray',
                    })
                    ->formatStateUsing(fn(?string $state): string => match ($state) {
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
                    ->sortable(),

                TextColumn::make('round_name')
                    ->label('Round')
                    ->badge()
                    ->color('primary')
                    ->sortable()
                    ->searchable(),

                TextColumn::make('completed_ends')
                    ->label('Ends')
                    ->suffix(' / 12')
                    ->sortable()
                    ->alignCenter()
                    ->color(fn($state): string => match (true) {
                        $state >= 12 => 'success',
                        $state >= 6 => 'warning',
                        default => 'danger',
                    }),

                TextColumn::make('total_score')
                    ->label('Total Score')
                    ->sortable()
                    ->weight('bold')
                    ->size(TextColumn\TextColumnSize::Large)
                    ->color('success')
                    ->alignCenter()
                    ->default(0),

                TextColumn::make('time_rank')
                    ->label('Time Rank')
                    ->badge()
                    ->alignCenter()
                    ->getStateUsing(function ($record) {
                        $currentTime = $record->total_time_seconds;
                        
                        if (!$currentTime || $currentTime < 10 || $currentTime > 14400) {
                            return '-';
                        }
                        
                        $allRecords = PlayerEndTotal::query()
                            ->select([
                                'registration_id',
                                'round_name',
                                DB::raw('MAX(time_taken_seconds) as total_time_seconds'),
                            ])
                            ->groupBy(['registration_id', 'round_name'])
                            ->havingRaw('MAX(time_taken_seconds) >= 10 AND MAX(time_taken_seconds) <= 14400')
                            ->orderBy('total_time_seconds', 'asc')
                            ->get();

                        $rank = null;
                        foreach ($allRecords as $index => $item) {
                            if ($item->registration_id === $record->registration_id && 
                                $item->round_name === $record->round_name) {
                                $rank = $index + 1;
                                break;
                            }
                        }

                        return $rank ?? '-';
                    })
                    ->color(fn($state): string => match (true) {
                        $state === 1 => 'warning',
                        $state === 2 => 'gray',
                        $state === 3 => 'danger',
                        $state === '-' => 'secondary',
                        default => 'primary',
                    })
                    ->icon(fn($state): string => match (true) {
                        $state === 1 => 'heroicon-m-bolt',
                        $state === 2 => 'heroicon-m-bolt',
                        $state === 3 => 'heroicon-m-bolt',
                        default => '',
                    })
                    ->sortable(false)
                    ->toggleable(),

                TextColumn::make('total_time_seconds')
                    ->label('Total Time')
                    ->sortable()
                    ->alignCenter()
                    ->formatStateUsing(function ($state) {
                        if (!$state || $state < 10 || $state > 14400) {
                            return '-';
                        }
                        $minutes = floor($state / 60);
                        $seconds = $state % 60;
                        return sprintf('%d:%02d', $minutes, $seconds);
                    })
                    ->color('info')
                    ->toggleable()
                    ->icon('heroicon-o-clock'),

                TextColumn::make('last_updated')
                    ->label('Terakhir Update')
                    ->dateTime('d M Y, H:i')
                    ->sortable()
                    ->toggleable()
                    ->since()
                    ->description(
                        fn($record): string =>
                        $record->last_updated
                            ? \Carbon\Carbon::parse($record->last_updated)->format('d M Y, H:i')
                            : '-'
                    )
            ])
            ->defaultSort('total_score', 'desc')
            ->filters([
                SelectFilter::make('round_name')
                    ->label('Round')
                    ->multiple()
                    ->searchable()
                    ->options(function () {
                        return PlayerEndTotal::query()
                            ->select('round_name')
                            ->distinct()
                            ->whereNotNull('round_name')
                            ->orderBy('round_name')
                            ->pluck('round_name', 'round_name')
                            ->toArray();
                    })
                    ->query(function (Builder $query, array $data) {
                        if (! empty($data['values'])) {
                            $query->where(function (Builder $query) use ($data) {
                                foreach ($data['values'] as $value) {
                                    $query->orWhereRaw('LOWER(round_name) = ?', [strtolower($value)]);
                                }
                            });
                        }
                    }),

                SelectFilter::make('bow_category')
                    ->label('Kategori Busur')
                    ->multiple()
                    ->searchable()
                    ->options([
                        'compound-target' => 'Compound - Target',
                        'compound-hunting' => 'Compound - Hunting',
                        'recurve-wooden' => 'Recurve - Wooden',
                        'recurve-olympic' => 'Recurve - Olympic',
                        'recurve-hunting' => 'Recurve - Hunting',
                        'recurve-barebow' => 'Recurve - Barebow',
                        'recurve-recreational' => 'Recurve - Recreational',
                        'traditional-horsebow' => 'Traditional - Horsebow',
                        'traditional-jemparing' => 'Traditional - Jemparing',
                    ]),
            ])
            ->actions([
                Tables\Actions\Action::make('view_details')
                    ->label('Detail')
                    ->icon('heroicon-m-eye')
                    ->color('info')
                    ->url(fn($record) => static::getUrl('view', [
                        'record' => $record->id,
                        'registration_id' => $record->registration_id,
                        'round' => $record->round_name,
                    ])),

                Tables\Actions\Action::make('export_player')
                    ->label('Export')
                    ->icon('heroicon-o-arrow-down-tray')
                    ->color('success')
                    ->form([
                        Select::make('format')
                            ->label('Format Excel')
                            ->options([
                                'detailed' => 'Detail Score (Tabel seperti History)',
                                'summary' => 'Summary (Ringkasan Saja)',
                            ])
                            ->default('detailed')
                            ->required()
                            ->helperText('Detail: Menampilkan tabel End | Arrow 1 | Arrow 2 | End Total | Running Total | Time'),
                    ])
                    ->action(function ($record, array $data) {
                        $registrationId = $record->registration_id;
                        $roundName = $record->round_name;
                        $playerName = $record->player_name;
                        $format = $data['format'];

                        if ($format === 'detailed') {
                            $export = new PlayerScoreDetailedExport($registrationId, $roundName, $playerName);
                        } else {
                            $export = new PlayerScoreSummaryExport($registrationId, $roundName);
                        }

                        $filename = 'Score_' . str_replace(' ', '_', $playerName) . '_' . str_replace(' ', '_', $roundName) . '_' . date('Ymd_His') . '.xlsx';

                        return Excel::download($export, $filename);
                    }),

                Tables\Actions\Action::make('reset_score')
                    ->label('Reset Score')
                    ->icon('heroicon-o-trash')
                    ->color('danger')
                    ->requiresConfirmation()
                    ->modalHeading('Reset Score Player')
                    ->modalDescription(fn($record) => 'Apakah Anda yakin ingin menghapus semua history scoring untuk ' . $record->player_name . '? Tindakan ini tidak dapat dibatalkan!')
                    ->modalSubmitActionLabel('Ya, Reset Score')
                    ->modalIcon('heroicon-o-exclamation-triangle')
                    ->action(function ($record) {
                        try {
                            $deleted = PlayerEndTotal::where('registration_id', $record->registration_id)
                                ->where('round_name', $record->round_name)
                                ->delete();

                            Notification::make()
                                ->title('Score Berhasil Direset')
                                ->body("Semua history scoring untuk {$record->player_name} telah dihapus ({$deleted} record).")
                                ->success()
                                ->send();
                        } catch (\Exception $e) {
                            Notification::make()
                                ->title('Gagal Reset Score')
                                ->body('Terjadi kesalahan: ' . $e->getMessage())
                                ->danger()
                                ->send();
                        }
                    }),
            ])
            ->headerActions([
                Action::make('export_all_rounds')
                    ->label('Export Semua Round')
                    ->icon('heroicon-o-document-arrow-down')
                    ->color('warning')
                    ->form([
                        Select::make('bow_category')
                            ->label('Filter Kategori Busur (Opsional)')
                            ->options([
                                'compound-target' => 'Compound - Target',
                                'compound-hunting' => 'Compound - Hunting',
                                'recurve-wooden' => 'Recurve - Wooden',
                                'recurve-olympic' => 'Recurve - Olympic',
                                'recurve-hunting' => 'Recurve - Hunting',
                                'recurve-barebow' => 'Recurve - Barebow',
                                'recurve-recreational' => 'Recurve - Recreational',
                                'traditional-horsebow' => 'Traditional - Horsebow',
                                'traditional-jemparing' => 'Traditional - Jemparing',
                            ])
                            ->searchable()
                            ->helperText('Kosongkan untuk export semua kategori. Export ini akan menampilkan score semua player di SEMUA round dalam satu file.'),
                    ])
                    ->action(function (array $data) {
                        $bowCategory = $data['bow_category'] ?? null;
                        $export = new AllPlayersAllRoundsExport($bowCategory);

                        $categoryText = $bowCategory ? '_' . str_replace('-', '_', $bowCategory) : '_All_Categories';
                        $filename = 'All_Players_All_Rounds' . $categoryText . '_' . date('Ymd_His') . '.xlsx';

                        return Excel::download($export, $filename);
                    }),

                Action::make('export_all')
                    ->label('Export Per Round')
                    ->icon('heroicon-o-arrow-down-tray')
                    ->color('success')
                    ->form([
                        Select::make('round_name')
                            ->label('Round')
                            ->options(function () {
                                return PlayerEndTotal::query()
                                    ->select('round_name')
                                    ->distinct()
                                    ->whereNotNull('round_name')
                                    ->orderBy('round_name')
                                    ->pluck('round_name', 'round_name')
                                    ->toArray();
                            })
                            ->searchable()
                            ->required()
                            ->helperText('Pilih round yang akan di-export'),

                        Select::make('bow_category')
                            ->label('Filter Kategori Busur (Opsional)')
                            ->options([
                                'compound-target' => 'Compound - Target',
                                'compound-hunting' => 'Compound - Hunting',
                                'recurve-wooden' => 'Recurve - Wooden',
                                'recurve-olympic' => 'Recurve - Olympic',
                                'recurve-hunting' => 'Recurve - Hunting',
                                'recurve-barebow' => 'Recurve - Barebow',
                                'recurve-recreational' => 'Recurve - Recreational',
                                'traditional-horsebow' => 'Traditional - Horsebow',
                                'traditional-jemparing' => 'Traditional - Jemparing',
                            ])
                            ->searchable()
                            ->helperText('Kosongkan untuk export semua kategori'),

                        Select::make('format')
                            ->label('Format Excel')
                            ->options([
                                'detailed' => 'Detail Score (Tabel per Player)',
                                'summary' => 'Summary (Ranking Semua Player)',
                            ])
                            ->default('summary')
                            ->required()
                            ->helperText('Detail: Tabel lengkap per player | Summary: Ringkasan ranking'),
                    ])
                    ->action(function (array $data) {
                        $roundName = $data['round_name'];
                        $bowCategory = $data['bow_category'] ?? null;
                        $format = $data['format'];

                        if ($format === 'detailed') {
                            $export = new AllPlayersDetailedExport($roundName, $bowCategory);
                        } else {
                            $export = new AllPlayersSummaryExport($roundName, $bowCategory);
                        }

                        $categoryText = $bowCategory ? '_' . str_replace('-', '_', $bowCategory) : '_All_Categories';
                        $filename = 'All_Scores_' . str_replace(' ', '_', $roundName) . $categoryText . '_' . date('Ymd_His') . '.xlsx';

                        return Excel::download($export, $filename);
                    }),

                Action::make('reset_all_scores')
                    ->label('Reset Semua Score')
                    ->icon('heroicon-o-trash')
                    ->color('danger')
                    ->requiresConfirmation()
                    ->modalHeading('Reset Semua Score')
                    ->modalDescription('PERINGATAN: Ini akan menghapus SEMUA history scoring dari SEMUA player! Tindakan ini tidak dapat dibatalkan!')
                    ->modalSubmitActionLabel('Ya, Hapus Semua Score')
                    ->modalIcon('heroicon-o-exclamation-triangle')
                    ->form([
                        Select::make('round_name')
                            ->label('Round (Opsional)')
                            ->options(function () {
                                return PlayerEndTotal::query()
                                    ->select('round_name')
                                    ->distinct()
                                    ->whereNotNull('round_name')
                                    ->orderBy('round_name')
                                    ->pluck('round_name', 'round_name')
                                    ->toArray();
                            })
                            ->searchable()
                            ->helperText('Kosongkan untuk menghapus semua round'),

                        Select::make('bow_category')
                            ->label('Kategori Busur (Opsional)')
                            ->options([
                                'compound-target' => 'Compound - Target',
                                'compound-hunting' => 'Compound - Hunting',
                                'recurve-wooden' => 'Recurve - Wooden',
                                'recurve-olympic' => 'Recurve - Olympic',
                                'recurve-hunting' => 'Recurve - Hunting',
                                'recurve-barebow' => 'Recurve - Barebow',
                                'recurve-recreational' => 'Recurve - Recreational',
                                'traditional-horsebow' => 'Traditional - Horsebow',
                                'traditional-jemparing' => 'Traditional - Jemparing',
                            ])
                            ->searchable()
                            ->helperText('Kosongkan untuk menghapus semua kategori'),
                    ])
                    ->action(function (array $data) {
                        try {
                            $query = PlayerEndTotal::query();

                            if (!empty($data['round_name'])) {
                                $query->where('round_name', $data['round_name']);
                            }

                            if (!empty($data['bow_category'])) {
                                $query->where('bow_category', $data['bow_category']);
                            }

                            $deleted = $query->delete();

                            $message = "Berhasil menghapus {$deleted} record scoring";
                            if (!empty($data['round_name'])) {
                                $message .= " untuk round {$data['round_name']}";
                            }
                            if (!empty($data['bow_category'])) {
                                $message .= " kategori {$data['bow_category']}";
                            }

                            Notification::make()
                                ->title('Reset Berhasil')
                                ->body($message)
                                ->success()
                                ->send();
                        } catch (\Exception $e) {
                            Notification::make()
                                ->title('Gagal Reset Score')
                                ->body('Terjadi kesalahan: ' . $e->getMessage())
                                ->danger()
                                ->send();
                        }
                    }),
            ])
            ->bulkActions([])
            ->emptyStateHeading('Belum Ada Score')
            ->emptyStateDescription('Score akan muncul setelah peserta mulai melakukan scoring.')
            ->emptyStateIcon('heroicon-o-trophy');
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListPlayerScores::route('/'),
            'view' => Pages\ViewPlayerScore::route('/{record}/view'),
        ];
    }

    public static function getNavigationBadge(): ?string
    {
        $count = PlayerEndTotal::select('registration_id')
            ->distinct()
            ->count();

        return $count > 0 ? (string) $count : null;
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'success';
    }

    public static function canCreate(): bool
    {
        return false;
    }

    public static function canEdit($record): bool
    {
        return false;
    }

    public static function canDelete($record): bool
    {
        return false;
    }
}
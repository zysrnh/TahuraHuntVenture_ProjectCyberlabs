<?php

namespace App\Filament\Admin\Resources;

use App\Filament\Admin\Resources\PlayerScoreResource\Pages;
use App\Models\PlayerEndTotal;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Support\Facades\DB;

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
                // Query untuk menampilkan 1 row per player per round
                PlayerEndTotal::query()
                    ->select([
                        DB::raw('MIN(id) as id'), // Primary key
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
                    ])
            )
            ->columns([
                TextColumn::make('rank')
                    ->label('Rank')
                    ->badge()
                    ->getStateUsing(function ($record, $rowLoop) {
                        return $rowLoop->iteration;
                    })
                    ->color(fn ($state): string => match (true) {
                        $state === 1 => 'warning',
                        $state === 2 => 'gray',
                        $state === 3 => 'danger',
                        default => 'primary',
                    })
                    ->icon(fn ($state): string => match (true) {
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
                    ->color(fn (?string $state): string => match (true) {
                        str_starts_with($state, 'compound') => 'info',
                        str_starts_with($state, 'recurve') => 'primary',
                        str_starts_with($state, 'traditional') => 'warning',
                        default => 'gray',
                    })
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
                    ->color(fn ($state): string => match (true) {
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

                TextColumn::make('last_updated')
                    ->label('Terakhir Update')
                    ->dateTime('d M Y, H:i')
                    ->sortable()
                    ->toggleable()
                    ->since()
                    ->description(fn ($record): string =>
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
                        // ✅ Ambil semua round_name unik dari database, diurutkan
                        return PlayerEndTotal::query()
                            ->select('round_name')
                            ->distinct()
                            ->whereNotNull('round_name')
                            ->orderBy('round_name')
                            ->pluck('round_name', 'round_name')
                            ->toArray();
                    })
                    ->query(function (Builder $query, array $data) {
                        // ✅ Case-insensitive search untuk round_name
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
                        // Compound
                        'compound-target' => 'Compound - Target',
                        'compound-hunting' => 'Compound - Hunting',
                        // Recurve
                        'recurve-wooden' => 'Recurve - Wooden',
                        'recurve-olympic' => 'Recurve - Olympic',
                        'recurve-hunting' => 'Recurve - Hunting',
                        'recurve-barebow' => 'Recurve - Barebow',
                        'recurve-recreational' => 'Recurve - Recreational',
                        // Traditional
                        'traditional-horsebow' => 'Traditional - Horsebow',
                        'traditional-jemparing' => 'Traditional - Jemparing',
                    ]),
            ])
            ->actions([
                Tables\Actions\Action::make('view_details')
                    ->label('Detail')
                    ->icon('heroicon-m-eye')
                    ->color('info')
                    ->url(fn ($record) => route('filament.admin.resources.player-scores.view', [
                        'record' => $record->registration_id,
                        'round' => $record->round_name,
                    ])),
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

    // Disable create, edit, delete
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
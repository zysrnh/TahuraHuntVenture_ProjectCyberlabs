<?php

namespace App\Filament\Admin\Resources\PlayerScoreResource\Pages;

use App\Filament\Admin\Resources\PlayerScoreResource;
use Filament\Resources\Pages\ListRecords;
use Filament\Actions;

class ListPlayerScores extends ListRecords
{
    protected static string $resource = PlayerScoreResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\Action::make('refresh')
                ->label('Refresh')
                ->icon('heroicon-m-arrow-path')
                ->color('gray')
                ->action(fn () => $this->redirect(request()->url())),
        ];
    }
}
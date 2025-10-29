<?php

namespace App\Filament\Admin\Resources\PlayerScoreResource\Pages;

use App\Filament\Admin\Resources\PlayerScoreResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditPlayerScore extends EditRecord
{
    protected static string $resource = PlayerScoreResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make(),
        ];
    }
}

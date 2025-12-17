<?php

namespace App\Filament\Admin\Resources\PlayerScoreResource\Pages;

use App\Filament\Admin\Resources\PlayerScoreResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;
use Filament\Notifications\Notification;

class EditPlayerScore extends EditRecord
{
    protected static string $resource = PlayerScoreResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\DeleteAction::make()
                ->label('Hapus Record')
                ->requiresConfirmation()
                ->modalHeading('Hapus Record Scoring')
                ->modalDescription('Apakah Anda yakin ingin menghapus record scoring ini?')
                ->successNotification(
                    Notification::make()
                        ->success()
                        ->title('Record Dihapus')
                        ->body('Record scoring berhasil dihapus.')
                ),
        ];
    }

    protected function getRedirectUrl(): string
    {
        return $this->getResource()::getUrl('index');
    }

    protected function getSavedNotification(): ?Notification
    {
        return Notification::make()
            ->success()
            ->title('Data Tersimpan')
            ->body('Perubahan scoring berhasil disimpan.');
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        // Auto-calculate end_total
        $data['end_total'] = ($data['arrow_1_score'] ?? 0) + ($data['arrow_2_score'] ?? 0);
        
        return $data;
    }
}
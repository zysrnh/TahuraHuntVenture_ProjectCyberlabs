<?php

namespace App\Filament\Admin\Resources\RegistrationResource\Pages;

use App\Filament\Admin\Resources\RegistrationResource;
use Filament\Actions;
use Filament\Resources\Pages\EditRecord;

class EditRegistration extends EditRecord
{
    protected static string $resource = RegistrationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\ViewAction::make(),
            Actions\DeleteAction::make(),
            Actions\ForceDeleteAction::make(),
            Actions\RestoreAction::make(),
        ];
    }

    protected function getRedirectUrl(): string
    {
        return static::getResource()::getUrl('index');
    }

    protected function mutateFormDataBeforeSave(array $data): array
    {
        // Normalisasi nomor telepon
        if (!empty($data['phone'])) {
            $cleanedPhone = preg_replace('/[^0-9]/', '', $data['phone']);
            
            // Hapus prefix 62 jika ada
            if (substr($cleanedPhone, 0, 2) === '62') {
                $data['phone'] = substr($cleanedPhone, 2);
            }
            // Hapus 0 di awal jika ada
            elseif (substr($cleanedPhone, 0, 1) === '0') {
                $data['phone'] = substr($cleanedPhone, 1);
            }
            // Jika tidak ada prefix, gunakan apa adanya
            else {
                $data['phone'] = $cleanedPhone;
            }
        }

        return $data;
    }
}
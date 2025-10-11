<?php

namespace App\Filament\Admin\Resources\RegistrationResource\Pages;

use App\Filament\Admin\Resources\RegistrationResource;
use App\Jobs\GenerateQr;
use Filament\Actions;
use Filament\Resources\Pages\CreateRecord;

class CreateRegistration extends CreateRecord
{
    protected static string $resource = RegistrationResource::class;

    protected function getRedirectUrl(): string
    {
        return static::getResource()::getUrl('index');
    }

    protected function mutateFormDataBeforeCreate(array $data): array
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

        // Set default approval status
        $data['is_approved'] = false;
        $data['approved_at'] = null;
        $data['has_attended'] = false;
        $data['attended_at'] = null;

        return $data;
    }

    protected function afterCreate(): void
    {
        // Generate QR code setelah registration dibuat
        GenerateQr::dispatch($this->record);
    }
}
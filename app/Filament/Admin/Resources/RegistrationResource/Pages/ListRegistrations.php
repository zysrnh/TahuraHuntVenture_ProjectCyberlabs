<?php

namespace App\Filament\Admin\Resources\RegistrationResource\Pages;

use App\Filament\Admin\Resources\RegistrationResource;
use App\Models\Registration;
use Filament\Actions;
use Filament\Resources\Components\Tab;
use Filament\Resources\Pages\ListRecords;
use Illuminate\Database\Eloquent\Builder;

class ListRegistrations extends ListRecords
{
    protected static string $resource = RegistrationResource::class;

    protected function getHeaderActions(): array
    {
        return [
            Actions\CreateAction::make(),
        ];
    }

    public function getTabs(): array
    {
        return [
            'all' => Tab::make('Semua Registrasi')
                ->badge(Registration::count()),
            
            'has_bow' => Tab::make('Punya Busur')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('has_bow', 'yes'))
                ->badge(Registration::where('has_bow', 'yes')->count())
                ->badgeColor('success'),
            
            'no_bow' => Tab::make('Tidak Punya Busur')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('has_bow', 'no'))
                ->badge(Registration::where('has_bow', 'no')->count())
                ->badgeColor('danger'),
            
            'modern' => Tab::make('Modern Bow')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('bow_main_category', 'modern'))
                ->badge(Registration::where('bow_main_category', 'modern')->count())
                ->badgeColor('info'),
            
            'traditional' => Tab::make('Traditional Bow')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('bow_main_category', 'traditional'))
                ->badge(Registration::where('bow_main_category', 'traditional')->count())
                ->badgeColor('warning'),
            
            'approved' => Tab::make('QR Sudah Dikirim')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('is_approved', true))
                ->badge(Registration::where('is_approved', true)->count())
                ->badgeColor('success'),
            
            'pending' => Tab::make('QR Belum Dikirim')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('is_approved', false)->orWhereNull('is_approved'))
                ->badge(Registration::where('is_approved', false)->orWhereNull('is_approved')->count())
                ->badgeColor('warning'),
            
            'attended' => Tab::make('Sudah Hadir')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('has_attended', true))
                ->badge(Registration::where('has_attended', true)->count())
                ->badgeColor('success'),
            
            'not_attended' => Tab::make('Belum Hadir')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('has_attended', false)->orWhereNull('has_attended'))
                ->badge(Registration::where('has_attended', false)->orWhereNull('has_attended')->count())
                ->badgeColor('danger'),
        ];
    }
}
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
            
            'barang' => Tab::make('Barang')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('business_type', 'barang'))
                ->badge(Registration::where('business_type', 'barang')->count()),
            
            'jasa' => Tab::make('Jasa')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('business_type', 'jasa'))
                ->badge(Registration::where('business_type', 'jasa')->count()),
            
            'approved' => Tab::make('Sudah Approved')
                ->modifyQueryUsing(fn (Builder $query) => $query->where('is_approved', true))
                ->badge(Registration::where('is_approved', true)->count())
                ->badgeColor('success'),
            
            'pending' => Tab::make('Belum Approved')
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
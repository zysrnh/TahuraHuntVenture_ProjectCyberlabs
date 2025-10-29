<?php

namespace App\Filament\Admin\Resources;

use App\Filament\Admin\Resources\RegistrationResource\Pages;
use App\Jobs\SendQrToWhatsapp;
use App\Models\Registration;
use Filament\Forms\Components\DatePicker;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Section as FormSection;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Forms\Components\Radio;
use Filament\Forms\Form;
use Filament\Infolists\Components\IconEntry;
use Filament\Infolists\Components\ImageEntry;
use Filament\Infolists\Components\Section as InfoListSection;
use Filament\Infolists\Components\TextEntry;
use Filament\Notifications\Notification;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Actions\Action;
use Filament\Tables\Actions\ActionGroup;
use Filament\Tables\Actions\BulkAction;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Columns\IconColumn;
use Filament\Tables\Filters\SelectFilter;
use Filament\Tables\Filters\TernaryFilter;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Database\Eloquent\SoftDeletingScope;

class RegistrationResource extends Resource
{
    protected static ?string $model = Registration::class;
    protected static ?string $navigationIcon = 'heroicon-s-clipboard-document-list';
    protected static ?string $navigationLabel = 'Registrasi Panahan';
    protected static ?string $pluralLabel = 'Registrasi Panahan';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                FormSection::make('Data Peserta')
                    ->columns(2)
                    ->schema([
                        TextInput::make('name')
                            ->label('Nama Lengkap')
                            ->required()
                            ->maxLength(255),
                        
                        TextInput::make('phone')
                            ->label('No WhatsApp')
                            ->tel()
                            ->required()
                            ->placeholder('0812xxxxxxxx')
                            ->dehydrateStateUsing(function (?string $state): ?string {
                                if (!$state) {
                                    return null;
                                }
                                $cleanedPhone = preg_replace('/[^0-9]/', '', $state);
                                if (substr($cleanedPhone, 0, 2) === '62') {
                                    return '0' . substr($cleanedPhone, 2);
                                }
                                return $cleanedPhone;
                            }),
                        
                        TextInput::make('club')
                            ->label('Asal Club')
                            ->required()
                            ->maxLength(255),
                        
                        Radio::make('gender')
                            ->label('Jenis Kelamin')
                            ->options([
                                'male' => 'Laki-laki',
                                'female' => 'Perempuan',
                            ])
                            ->required()
                            ->inline(),
                        
                        Select::make('domicile')
                            ->label('Domisili')
                            ->required()
                            ->options([
                                'Aceh' => 'Aceh',
                                'Sumatera Utara' => 'Sumatera Utara',
                                'Sumatera Barat' => 'Sumatera Barat',
                                'Riau' => 'Riau',
                                'Jambi' => 'Jambi',
                                'Sumatera Selatan' => 'Sumatera Selatan',
                                'Bengkulu' => 'Bengkulu',
                                'Lampung' => 'Lampung',
                                'Kepulauan Bangka Belitung' => 'Kepulauan Bangka Belitung',
                                'Kepulauan Riau' => 'Kepulauan Riau',
                                'DKI Jakarta' => 'DKI Jakarta',
                                'Jawa Barat' => 'Jawa Barat',
                                'Jawa Tengah' => 'Jawa Tengah',
                                'DI Yogyakarta' => 'DI Yogyakarta',
                                'Jawa Timur' => 'Jawa Timur',
                                'Banten' => 'Banten',
                                'Bali' => 'Bali',
                                'Nusa Tenggara Barat' => 'Nusa Tenggara Barat',
                                'Nusa Tenggara Timur' => 'Nusa Tenggara Timur',
                                'Kalimantan Barat' => 'Kalimantan Barat',
                                'Kalimantan Tengah' => 'Kalimantan Tengah',
                                'Kalimantan Selatan' => 'Kalimantan Selatan',
                                'Kalimantan Timur' => 'Kalimantan Timur',
                                'Kalimantan Utara' => 'Kalimantan Utara',
                                'Sulawesi Utara' => 'Sulawesi Utara',
                                'Sulawesi Tengah' => 'Sulawesi Tengah',
                                'Sulawesi Selatan' => 'Sulawesi Selatan',
                                'Sulawesi Tenggara' => 'Sulawesi Tenggara',
                                'Gorontalo' => 'Gorontalo',
                                'Sulawesi Barat' => 'Sulawesi Barat',
                                'Maluku' => 'Maluku',
                                'Maluku Utara' => 'Maluku Utara',
                                'Papua Barat' => 'Papua Barat',
                                'Papua' => 'Papua',
                            ])
                            ->searchable(),
                        
                        DatePicker::make('birth_date')
                            ->label('Tanggal Lahir')
                            ->required()
                            ->maxDate('2012-12-31')
                            ->displayFormat('d/m/Y')
                            ->native(false),
                        
                        Select::make('shirt_size')
                            ->label('Ukuran Baju')
                            ->required()
                            ->options([
                                'S' => 'S',
                                'M' => 'M',
                                'L' => 'L',
                                'XL' => 'XL',
                                'XXL' => 'XXL',
                                'XXXL' => 'XXXL',
                            ]),
                    ]),

                FormSection::make('Data Busur')
                    ->columns(2)
                    ->schema([
                        Radio::make('has_bow')
                            ->label('Apakah Membawa Busur?')
                            ->options([
                                'yes' => 'Ya',
                                'no' => 'Tidak',
                            ])
                            ->inline()
                            ->reactive()
                            ->default('no'),
                        
                        Radio::make('bow_main_category')
                            ->label('Kategori Utama Busur')
                            ->options([
                                'modern' => 'Modern (Compound/Recurve)',
                                'traditional' => 'Traditional',
                            ])
                            ->inline()
                            ->reactive()
                            ->nullable()
                            ->visible(fn ($get) => $get('has_bow') === 'yes'),
                        
                        Radio::make('bow_category')
                            ->label('Sub-Kategori Busur')
                            ->options(function ($get) {
                                $mainCategory = $get('bow_main_category');
                                
                                if ($mainCategory === 'modern') {
                                    return [
                                        'compound' => 'Compound Bow',
                                        'recurve' => 'Recurve Bow',
                                    ];
                                }
                                
                                if ($mainCategory === 'traditional') {
                                    return [
                                        'horsebow' => 'Horsebow',
                                        'wooden' => 'Wooden/Jemparing',
                                    ];
                                }
                                
                                return [];
                            })
                            ->inline()
                            ->nullable()
                            ->visible(fn ($get) => $get('has_bow') === 'yes' && $get('bow_main_category') !== null),
                    ]),

                FormSection::make('Data Pembayaran')
                    ->columns(2)
                    ->schema([
                        TextInput::make('order_id')
                            ->label('Order ID')
                            ->disabled()
                            ->dehydrated(false)
                            ->visible(fn ($record) => $record !== null),
                        
                        TextInput::make('amount')
                            ->label('Jumlah Pembayaran')
                            ->numeric()
                            ->prefix('Rp')
                            ->default(150000)
                            ->required(),
                        
                        Select::make('payment_status')
                            ->label('Status Pembayaran')
                            ->options([
                                'pending' => 'Menunggu Pembayaran',
                                'paid' => 'Sudah Dibayar',
                                'failed' => 'Gagal',
                                'expired' => 'Kadaluarsa',
                                'cancelled' => 'Dibatalkan',
                            ])
                            ->default('pending')
                            ->required()
                            ->reactive(),
                        
                        DateTimePicker::make('paid_at')
                            ->label('Tanggal Pembayaran')
                            ->displayFormat('d/m/Y H:i')
                            ->native(false)
                            ->visible(fn ($get) => $get('payment_status') === 'paid'),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('unique_code')
                    ->label('Kode Unik')
                    ->searchable()
                    ->sortable()
                    ->badge()
                    ->color('primary')
                    ->copyable(),

                TextColumn::make('name')
                    ->label('Nama Peserta')
                    ->searchable()
                    ->sortable()
                    ->wrap(),

                TextColumn::make('phone')
                    ->label('No WhatsApp')
                    ->searchable()
                    ->copyable()
                    ->copyMessage('Nomor berhasil disalin')
                    ->toggleable(),

                TextColumn::make('payment_status')
                    ->label('Status Bayar')
                    ->badge()
                    ->color(fn(?string $state): string => match ($state) {
                        'paid' => 'success',
                        'pending' => 'warning',
                        'failed' => 'danger',
                        'expired' => 'gray',
                        'cancelled' => 'secondary',
                        default => 'gray',
                    })
                    ->formatStateUsing(fn(?string $state): string => match ($state) {
                        'paid' => 'Lunas',
                        'pending' => 'Pending',
                        'failed' => 'Gagal',
                        'expired' => 'Expired',
                        'cancelled' => 'Batal',
                        default => '-',
                    })
                    ->sortable(),


                TextColumn::make('bow_category')
                    ->label('Kategori Busur')
                    ->badge()
                    ->color(fn(?string $state): string => match ($state) {
                        'compound' => 'info',
                        'recurve' => 'success',
                        'horsebow' => 'warning',
                        'wooden' => 'danger',
                        default => 'gray',
                    })
                    ->formatStateUsing(fn(?string $state): string => match ($state) {
                        'compound' => 'Compound',
                        'recurve' => 'Recurve',
                        'horsebow' => 'Horsebow',
                        'wooden' => 'Wooden/Jemparing',
                        default => '-',
                    })
                    ->sortable()
                    ->toggleable(),

                TextColumn::make('club')
                    ->label('Club')
                    ->searchable()
                    ->sortable()
                    ->wrap()
                    ->limit(30)
                    ->toggleable()
                    ->toggledHiddenByDefault(),

                IconColumn::make('is_approved')
                    ->label('Status QR')
                    ->boolean()
                    ->trueIcon('heroicon-o-check-circle')
                    ->falseIcon('heroicon-o-clock')
                    ->trueColor('success')
                    ->falseColor('warning')
                    ->sortable()
                    ->tooltip(fn (Registration $record): string => 
                        $record->is_approved 
                            ? 'QR sudah dikirim' 
                            : 'QR belum dikirim'
                    ),

                IconColumn::make('has_attended')
                    ->label('Kehadiran')
                    ->boolean()
                    ->trueIcon('heroicon-o-check-circle')
                    ->falseIcon('heroicon-o-x-circle')
                    ->trueColor('success')
                    ->falseColor('danger')
                    ->sortable(),

                TextColumn::make('created_at')
                    ->label('Tgl Daftar')
                    ->dateTime('d M Y, H:i')
                    ->sortable()
                    ->toggleable()
                    ->toggledHiddenByDefault(),
            ])
            ->defaultSort('created_at', 'desc')
            ->filters([
                SelectFilter::make('payment_status')
                    ->label('Status Pembayaran')
                    ->options([
                        'pending' => 'Menunggu Pembayaran',
                        'paid' => 'Sudah Dibayar',
                        'failed' => 'Gagal',
                        'expired' => 'Kadaluarsa',
                        'cancelled' => 'Dibatalkan',
                    ]),

                SelectFilter::make('bow_category')
                    ->label('Kategori Busur')
                    ->options([
                        'compound' => 'Compound',
                        'recurve' => 'Recurve',
                        'horsebow' => 'Horsebow',
                        'wooden' => 'Wooden/Jemparing',
                    ]),

                TernaryFilter::make('is_approved')
                    ->label('Status QR')
                    ->placeholder('Semua')
                    ->trueLabel('Sudah Dikirim')
                    ->falseLabel('Belum Dikirim'),

                TernaryFilter::make('has_attended')
                    ->label('Kehadiran')
                    ->placeholder('Semua')
                    ->trueLabel('Sudah Hadir')
                    ->falseLabel('Belum Hadir'),

                Tables\Filters\TrashedFilter::make(),
            ])
            ->actions([
                ActionGroup::make([
                    Tables\Actions\ViewAction::make()
                        ->label('Detail')
                        ->infolist([
                            InfoListSection::make('Informasi Peserta')
                                ->columns(2)
                                ->schema([
                                    TextEntry::make('unique_code')
                                        ->label('Kode Unik')
                                        ->badge()
                                        ->color('primary')
                                        ->copyable(),
                                    TextEntry::make('name')
                                        ->label('Nama Lengkap'),
                                    TextEntry::make('phone')
                                        ->label('No WhatsApp')
                                        ->copyable(),
                                    TextEntry::make('club')
                                        ->label('Asal Club'),
                                    TextEntry::make('gender_label')
                                        ->label('Jenis Kelamin'),
                                    TextEntry::make('domicile')
                                        ->label('Domisili'),
                                    TextEntry::make('birth_date')
                                        ->label('Tanggal Lahir')
                                        ->date('d F Y'),
                                    TextEntry::make('shirt_size')
                                        ->label('Ukuran Baju')
                                        ->badge(),
                                ]),
                            
                            InfoListSection::make('Informasi Busur')
                                ->columns(2)
                                ->schema([
                                    TextEntry::make('has_bow_label')
                                        ->label('Membawa Busur'),
                                    TextEntry::make('bow_main_category')
                                        ->label('Kategori Utama')
                                        ->formatStateUsing(fn(?string $state): string => match ($state) {
                                            'modern' => 'Modern (Compound/Recurve)',
                                            'traditional' => 'Traditional',
                                            default => '-',
                                        })
                                        ->badge(),
                                    TextEntry::make('bow_category')
                                        ->label('Sub-Kategori')
                                        ->formatStateUsing(fn(?string $state): string => match ($state) {
                                            'compound' => 'Compound',
                                            'recurve' => 'Recurve',
                                            'horsebow' => 'Horsebow',
                                            'wooden' => 'Wooden/Jemparing',
                                            default => '-',
                                        })
                                        ->badge()
                                        ->color(fn(?string $state): string => match ($state) {
                                            'compound' => 'info',
                                            'recurve' => 'success',
                                            'horsebow' => 'warning',
                                            'wooden' => 'danger',
                                            default => 'gray',
                                        }),
                                ])
                                ->visible(fn (Registration $record) => $record->has_bow === 'yes'),

                            InfoListSection::make('Informasi Pembayaran')
                                ->columns(2)
                                ->schema([
                                    TextEntry::make('order_id')
                                        ->label('Order ID')
                                        ->default('-'),
                                    TextEntry::make('amount')
                                        ->label('Jumlah')
                                        ->money('IDR'),
                                    TextEntry::make('payment_status_label')
                                        ->label('Status Pembayaran')
                                        ->badge()
                                        ->color(fn (Registration $record): string => $record->payment_status_color),
                                    TextEntry::make('paid_at')
                                        ->label('Dibayar Pada')
                                        ->dateTime('d M Y, H:i')
                                        ->default('Belum dibayar'),
                                ]),
                            
                            InfoListSection::make('QR Code')
                                ->schema([
                                    ImageEntry::make('qr_full_path')
                                        ->label('QR Code')
                                        ->height(300),
                                ]),
                            
                            InfoListSection::make('Status')
                                ->columns(2)
                                ->schema([
                                    IconEntry::make('is_approved')
                                        ->label('Status Pengiriman QR')
                                        ->boolean(),
                                    TextEntry::make('approved_at')
                                        ->label('Dikirim Pada')
                                        ->dateTime('d M Y, H:i')
                                        ->default('Belum dikirim'),
                                    IconEntry::make('has_attended')
                                        ->label('Status Kehadiran')
                                        ->boolean(),
                                    TextEntry::make('attended_at')
                                        ->label('Hadir Pada')
                                        ->dateTime('d M Y, H:i')
                                        ->default('Belum hadir'),
                                ]),
                        ]),
                    
                    Tables\Actions\EditAction::make(),
                    
                    Action::make('view_qr')
                        ->label('Lihat QR')
                        ->icon('heroicon-o-qr-code')
                        ->color('info')
                        ->url(fn (Registration $record) => asset($record->qr_path))
                        ->openUrlInNewTab(),
                    
                    Action::make('mark_as_paid')
                        ->label('Tandai Lunas')
                        ->icon('heroicon-o-banknotes')
                        ->color('success')
                        ->requiresConfirmation()
                        ->modalHeading('Konfirmasi Pembayaran')
                        ->modalDescription(fn (Registration $record) => "Tandai pembayaran {$record->name} sebagai lunas?")
                        ->modalSubmitActionLabel('Ya, Tandai Lunas')
                        ->action(function (Registration $record) {
                            $record->update([
                                'payment_status' => 'paid',
                                'paid_at' => now(),
                            ]);
                            
                            Notification::make()
                                ->title('Pembayaran Berhasil Dikonfirmasi')
                                ->body("Pembayaran {$record->name} telah ditandai lunas")
                                ->success()
                                ->send();
                        })
                        ->visible(fn (Registration $record) => $record->payment_status !== 'paid'),
                    
                    Action::make('send_qr')
                        ->label('Kirim QR')
                        ->icon('heroicon-o-paper-airplane')
                        ->color('success')
                        ->requiresConfirmation()
                        ->modalHeading('Kirim QR Code')
                        ->modalDescription(fn (Registration $record) => "Kirim QR code ke {$record->phone}?")
                        ->modalSubmitActionLabel('Ya, Kirim')
                        ->action(function (Registration $record) {
                            $record->update([
                                'is_approved' => true,
                                'approved_at' => now(),
                            ]);
                            SendQrToWhatsapp::dispatch($record);
                            
                            Notification::make()
                                ->title('QR Sedang Dikirim')
                                ->body("QR code untuk {$record->name} sedang dikirim ke WhatsApp")
                                ->success()
                                ->send();
                        })
                        ->visible(fn (Registration $record) => !$record->is_approved && $record->payment_status === 'paid'),
                    
                    Action::make('approve_attendance')
                        ->label('Approve Kehadiran')
                        ->icon('heroicon-o-check-badge')
                        ->color('success')
                        ->requiresConfirmation()
                        ->modalHeading('Approve Kehadiran Peserta')
                        ->modalDescription(fn (Registration $record) => "Apakah Anda yakin ingin approve kehadiran {$record->name}?")
                        ->modalSubmitActionLabel('Ya, Approve')
                        ->modalIcon('heroicon-o-check-circle')
                        ->action(function (Registration $record) {
                            $record->update([
                                'has_attended' => true,
                                'attended_at' => now(),
                            ]);
                            
                            Notification::make()
                                ->title('Kehadiran Berhasil Diapprove')
                                ->body("{$record->name} telah hadir pada " . now()->format('d M Y H:i'))
                                ->success()
                                ->duration(5000)
                                ->send();
                        })
                        ->visible(fn (Registration $record) => !$record->has_attended),
                    
                    Action::make('cancel_attendance')
                        ->label('Batalkan Kehadiran')
                        ->icon('heroicon-o-x-circle')
                        ->color('danger')
                        ->requiresConfirmation()
                        ->modalHeading('Batalkan Kehadiran Peserta')
                        ->modalDescription(fn (Registration $record) => "Apakah Anda yakin ingin membatalkan kehadiran {$record->name}?")
                        ->modalSubmitActionLabel('Ya, Batalkan')
                        ->modalIcon('heroicon-o-exclamation-triangle')
                        ->action(function (Registration $record) {
                            $record->update([
                                'has_attended' => false,
                                'attended_at' => null,
                            ]);
                            
                            Notification::make()
                                ->title('Kehadiran Dibatalkan')
                                ->body("Kehadiran {$record->name} telah dibatalkan")
                                ->warning()
                                ->duration(5000)
                                ->send();
                        })
                        ->visible(fn (Registration $record) => $record->has_attended),
                    
                    Tables\Actions\DeleteAction::make(),
                ])
                    ->label('Aksi')
                    ->icon('heroicon-m-ellipsis-vertical')
                    ->size('sm')
                    ->color('gray')
                    ->button(),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    BulkAction::make('mark_as_paid_bulk')
                        ->label('Tandai Lunas')
                        ->icon('heroicon-o-banknotes')
                        ->color('success')
                        ->requiresConfirmation()
                        ->action(function (Collection $records) {
                            $updated = 0;
                            $records->each(function (Registration $record) use (&$updated) {
                                if ($record->payment_status !== 'paid') {
                                    $record->update([
                                        'payment_status' => 'paid',
                                        'paid_at' => now(),
                                    ]);
                                    $updated++;
                                }
                            });
                            Notification::make()
                                ->title("{$updated} pembayaran berhasil dikonfirmasi")
                                ->success()
                                ->send();
                        }),

                    BulkAction::make('send_qr_bulk')
                        ->label('Kirim QR ke WhatsApp')
                        ->icon('heroicon-o-paper-airplane')
                        ->color('success')
                        ->action(function (Collection $records) {
                            $sent = 0;
                            $records->each(function (Registration $record) use (&$sent) {
                                if (!$record->is_approved && $record->payment_status === 'paid') {
                                    $record->update(['is_approved' => true, 'approved_at' => now()]);
                                    SendQrToWhatsapp::dispatch($record);
                                    $sent++;
                                }
                            });
                            Notification::make()
                                ->title("{$sent} QR code sedang dikirim")
                                ->success()
                                ->send();
                        }),

                    BulkAction::make('approve_attendance_bulk')
                        ->label('Approve Kehadiran')
                        ->icon('heroicon-o-check-badge')
                        ->color('success')
                        ->requiresConfirmation()
                        ->modalHeading('Approve Kehadiran Massal')
                        ->modalDescription('Approve kehadiran untuk semua peserta yang dipilih?')
                        ->action(function (Collection $records) {
                            $approved = 0;
                            $records->each(function (Registration $record) use (&$approved) {
                                if (!$record->has_attended) {
                                    $record->update([
                                        'has_attended' => true,
                                        'attended_at' => now(),
                                    ]);
                                    $approved++;
                                }
                            });
                            Notification::make()
                                ->title("{$approved} kehadiran berhasil diapprove")
                                ->success()
                                ->send();
                        }),

                    Tables\Actions\DeleteBulkAction::make(),
                ]),
            ]);
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListRegistrations::route('/'),
            'create' => Pages\CreateRegistration::route('/create'),
            'edit' => Pages\EditRegistration::route('/{record}/edit'),
        ];
    }

    public static function getNavigationBadge(): ?string
    {
        $unpaidCount = static::getModel()::where('payment_status', '!=', 'paid')->count();
        return $unpaidCount > 0 ? (string) $unpaidCount : null;
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()->withoutGlobalScopes([SoftDeletingScope::class]);
    }
}
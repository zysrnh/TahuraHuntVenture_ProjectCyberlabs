<?php

namespace App\Filament\Admin\Resources;

use App\Filament\Admin\Resources\RegistrationResource\Pages;
use App\Jobs\SendQrToWhatsapp;
use App\Models\Registration;
use Filament\Forms\Components\FileUpload;
use Filament\Forms\Components\Section as FormSection;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\Textarea;
use Filament\Forms\Components\TextInput;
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
use Illuminate\Support\Facades\Storage;
use App\Exports\RegistrationsExport;
use Maatwebsite\Excel\Facades\Excel;

class RegistrationResource extends Resource
{
    protected static ?string $model = Registration::class;
    protected static ?string $navigationIcon = 'heroicon-s-clipboard-document-list';
    protected static ?string $navigationLabel = 'Registrasi';
    protected static ?string $pluralLabel = 'Registrasi';

    public static function form(Form $form): Form
    {
        return $form
            ->schema([
                FormSection::make('Informasi Peserta')
                    ->columns(2)
                    ->schema([
                        TextInput::make('name')
                            ->label('Nama Lengkap')
                            ->required()
                            ->maxLength(255),
                        
                        TextInput::make('phone')
                            ->label('Nomor Telepon (WhatsApp)')
                            ->tel()
                            ->required()
                            ->placeholder('Contoh: 081234567890')
                            ->dehydrateStateUsing(function (?string $state): ?string {
                                if (!$state) {
                                    return null;
                                }
                                $cleanedPhone = preg_replace('/[^0-9]/', '', $state);
                                if (substr($cleanedPhone, 0, 2) === '62') {
                                    return substr($cleanedPhone, 2);
                                }
                                if (substr($cleanedPhone, 0, 1) === '0') {
                                    return substr($cleanedPhone, 1);
                                }
                                return $cleanedPhone;
                            }),
                    ]),

                FormSection::make('Informasi Perusahaan')
                    ->columns(2)
                    ->schema([
                        TextInput::make('company_name')
                            ->label('Nama Perusahaan/Brand')
                            ->required()
                            ->maxLength(255),
                        
                        Textarea::make('company_address')
                            ->label('Alamat Perusahaan')
                            ->required()
                            ->rows(3)
                            ->columnSpanFull(),
                    ]),

                FormSection::make('Klasifikasi Usaha')
                    ->columns(2)
                    ->schema([
                        Select::make('business_classification')
                            ->label('Klasifikasi Usaha')
                            ->required()
                            ->options([
                                'umkm' => 'UMKM',
                                'menengah' => 'Menengah',
                                'besar' => 'Besar',
                            ]),
                        
                        Select::make('business_type')
                            ->label('Tipe Barang/Jasa')
                            ->required()
                            ->options([
                                'barang' => 'Barang',
                                'jasa' => 'Jasa',
                            ]),
                    ]),

                FormSection::make('Informasi Sponsor')
                    ->schema([
                        TextInput::make('sponsor_name')
                            ->label('Sponsor Yang Mengundang')
                            ->required()
                            ->maxLength(255),
                    ]),

                FormSection::make('Bukti Pembayaran')
                    ->schema([
                        FileUpload::make('payment_proof')
                            ->label('Bukti Bayar')
                            ->image()
                            ->directory('payment-proofs')
                            ->visibility('public')
                            ->maxSize(5120)
                            ->acceptedFileTypes(['image/png', 'image/jpeg', 'image/jpg'])
                            ->helperText('Format: PNG, JPG, JPEG (Max 5MB)')
                            ->imagePreviewHeight('250'),
                    ]),
            ]);
    }

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                TextColumn::make('name')
                    ->label('Nama')
                    ->searchable()
                    ->sortable()
                    ->wrap(),

                TextColumn::make('company_name')
                    ->label('Nama Perusahaan')
                    ->searchable()
                    ->sortable()
                    ->wrap(),

                TextColumn::make('phone')
                    ->label('No WhatsApp')
                    ->searchable()
                    ->copyable()
                    ->copyMessage('Nomor berhasil disalin'),

                TextColumn::make('business_classification')
                    ->label('Klasifikasi Usaha')
                    ->badge()
                    ->color(fn(string $state): string => match ($state) {
                        'umkm' => 'warning',
                        'menengah' => 'info',
                        'besar' => 'success',
                        default => 'gray',
                    })
                    ->formatStateUsing(fn(string $state): string => match ($state) {
                        'umkm' => 'UMKM',
                        'menengah' => 'Menengah',
                        'besar' => 'Besar',
                        default => ucfirst($state),
                    })
                    ->searchable()
                    ->sortable(),

                TextColumn::make('business_type')
                    ->label('Barang/Jasa')
                    ->badge()
                    ->color(fn(string $state): string => match ($state) {
                        'barang' => 'success',
                        'jasa' => 'info',
                        default => 'gray',
                    })
                    ->formatStateUsing(fn(string $state): string => match ($state) {
                        'barang' => 'Barang',
                        'jasa' => 'Jasa',
                        default => ucfirst($state),
                    })
                    ->searchable()
                    ->sortable(),

                TextColumn::make('sponsor_name')
                    ->label('Sponsor Yang Mengundang')
                    ->searchable()
                    ->sortable()
                    ->wrap(),

                IconColumn::make('is_approved')
                    ->label('Status')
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
                    ->sortable()
                    ->action(
                        Action::make('toggle_attendance')
                            ->label(fn (Registration $record): string => 
                                $record->has_attended ? 'Batalkan Kehadiran' : 'Tandai Hadir'
                            )
                            ->requiresConfirmation()
                            ->modalHeading(fn (Registration $record): string => 
                                $record->has_attended ? 'Batalkan Kehadiran?' : 'Tandai Hadir?'
                            )
                            ->modalDescription(fn (Registration $record): string => 
                                $record->has_attended 
                                    ? "Batalkan kehadiran untuk {$record->name}?" 
                                    : "Tandai {$record->name} sebagai hadir?"
                            )
                            ->action(function (Registration $record) {
                                $record->update([
                                    'has_attended' => !$record->has_attended,
                                    'attended_at' => !$record->has_attended ? now() : null,
                                ]);

                                Notification::make()
                                    ->title('Kehadiran Diperbarui')
                                    ->body(
                                        $record->has_attended 
                                            ? "{$record->name} berhasil ditandai hadir." 
                                            : "Kehadiran {$record->name} berhasil dibatalkan."
                                    )
                                    ->success()
                                    ->send();
                            })
                    ),

                TextColumn::make('created_at')
                    ->label('Tgl Daftar')
                    ->dateTime('d M Y, H:i')
                    ->sortable()
                    ->toggleable()
                    ->toggledHiddenByDefault(),
            ])
            ->defaultSort('created_at', 'desc')
            ->filters([
                SelectFilter::make('business_type')
                    ->label('Tipe')
                    ->options([
                        'barang' => 'Barang',
                        'jasa' => 'Jasa',
                    ]),
                
                SelectFilter::make('business_classification')
                    ->label('Klasifikasi Usaha')
                    ->options([
                        'umkm' => 'UMKM',
                        'menengah' => 'Menengah',
                        'besar' => 'Besar',
                    ]),

                TernaryFilter::make('is_approved')
                    ->label('Status Pengiriman QR')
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
                                        ->copyable()
                                        ->copyMessage('Kode berhasil disalin'),
                                    TextEntry::make('name')->label('Nama Lengkap'),
                                    TextEntry::make('phone')
                                        ->label('Nomor Telepon (WhatsApp)')
                                        ->formatStateUsing(fn (string $state): string => '+62' . $state)
                                        ->copyable()
                                        ->copyMessage('Nomor berhasil disalin'),
                                ]),
                            
                            InfoListSection::make('Informasi Perusahaan')
                                ->columns(2)
                                ->schema([
                                    TextEntry::make('company_name')->label('Nama Perusahaan/Brand'),
                                    TextEntry::make('company_address')
                                        ->label('Alamat Perusahaan')
                                        ->columnSpanFull()
                                        ->default('Tidak ada alamat'),
                                ]),
                            
                            InfoListSection::make('Klasifikasi Usaha')
                                ->columns(2)
                                ->schema([
                                    TextEntry::make('business_classification')
                                        ->label('Klasifikasi Usaha')
                                        ->badge()
                                        ->color(fn (string $state): string => match ($state) {
                                            'umkm' => 'warning',
                                            'menengah' => 'info',
                                            'besar' => 'success',
                                            default => 'gray',
                                        })
                                        ->formatStateUsing(fn (string $state): string => match ($state) {
                                            'umkm' => 'UMKM',
                                            'menengah' => 'Menengah',
                                            'besar' => 'Besar',
                                            default => ucfirst($state),
                                        }),
                                    TextEntry::make('business_type')
                                        ->label('Tipe Barang/Jasa')
                                        ->badge()
                                        ->color(fn (string $state): string => match ($state) {
                                            'barang' => 'success',
                                            'jasa' => 'info',
                                            default => 'gray',
                                        })
                                        ->formatStateUsing(fn (string $state): string => match ($state) {
                                            'barang' => 'Barang',
                                            'jasa' => 'Jasa',
                                            default => ucfirst($state),
                                        }),
                                ]),
                            
                            InfoListSection::make('Informasi Sponsor')
                                ->schema([
                                    TextEntry::make('sponsor_name')
                                        ->label('Sponsor Yang Mengundang'),
                                ]),
                            
                            InfoListSection::make('Bukti Pembayaran')
                                ->schema([
                                    ImageEntry::make('payment_proof')
                                        ->label('Bukti Bayar')
                                        ->height(400)
                                        ->disk('public')
                                        ->visible(fn (Registration $record) => !empty($record->payment_proof)),
                                    
                                    TextEntry::make('payment_status')
                                        ->label('Status Bukti Bayar')
                                        ->default('Belum ada bukti pembayaran')
                                        ->badge()
                                        ->color('danger')
                                        ->visible(fn (Registration $record) => empty($record->payment_proof)),
                                ]),
                            
                            InfoListSection::make('QR Code Pendaftaran')
                                ->description('QR Code ini sudah di-generate saat pendaftaran')
                                ->schema([
                                    ImageEntry::make('qr_full_path')
                                        ->label('QR Code')
                                        ->height(300)
                                        ->visible(fn (Registration $record) => !empty($record->unique_code)),
                                    
                                    TextEntry::make('qr_status')
                                        ->label('Status QR')
                                        ->default('QR Code belum tersedia')
                                        ->badge()
                                        ->color('danger')
                                        ->visible(fn (Registration $record) => empty($record->unique_code)),
                                ]),
                            
                            InfoListSection::make('Status Pengiriman QR')
                                ->columns(2)
                                ->schema([
                                    IconEntry::make('is_approved')
                                        ->label('Status Pengiriman')
                                        ->boolean()
                                        ->trueIcon('heroicon-o-check-circle')
                                        ->falseIcon('heroicon-o-clock')
                                        ->trueColor('success')
                                        ->falseColor('warning'),
                                    TextEntry::make('approved_at')
                                        ->label('Dikirim Pada')
                                        ->dateTime('d M Y, H:i')
                                        ->timezone('Asia/Jakarta')
                                        ->default('Belum dikirim'),
                                ]),
                            
                            InfoListSection::make('Status Kehadiran')
                                ->columns(2)
                                ->schema([
                                    IconEntry::make('has_attended')
                                        ->label('Status Kehadiran')
                                        ->boolean(),
                                    TextEntry::make('attended_at')
                                        ->label('Hadir Pada')
                                        ->dateTime('d M Y, H:i')
                                        ->timezone('Asia/Jakarta')
                                        ->default('Belum hadir'),
                                ]),

                            InfoListSection::make('Informasi Tambahan')
                                ->columns(2)
                                ->schema([
                                    TextEntry::make('created_at')
                                        ->label('Tanggal Registrasi')
                                        ->dateTime('d M Y, H:i')
                                        ->timezone('Asia/Jakarta'),
                                    TextEntry::make('updated_at')
                                        ->label('Terakhir Diupdate')
                                        ->dateTime('d M Y, H:i')
                                        ->timezone('Asia/Jakarta'),
                                ])
                        ]),
                    
                    Tables\Actions\EditAction::make()->label('Edit'),
                    
                    Action::make('toggle_attendance')
                        ->label(fn (Registration $record): string => 
                            $record->has_attended ? 'Batalkan Kehadiran' : 'Tandai Hadir'
                        )
                        ->icon(fn (Registration $record): string => 
                            $record->has_attended ? 'heroicon-o-x-circle' : 'heroicon-o-check-circle'
                        )
                        ->color(fn (Registration $record): string => 
                            $record->has_attended ? 'danger' : 'success'
                        )
                        ->requiresConfirmation()
                        ->modalHeading(fn (Registration $record): string => 
                            $record->has_attended ? 'Batalkan Kehadiran?' : 'Tandai Hadir?'
                        )
                        ->modalDescription(fn (Registration $record): string => 
                            $record->has_attended 
                                ? "Batalkan kehadiran untuk {$record->name}?" 
                                : "Tandai {$record->name} sebagai hadir secara manual?"
                        )
                        ->action(function (Registration $record) {
                            $record->update([
                                'has_attended' => !$record->has_attended,
                                'attended_at' => !$record->has_attended ? now() : null,
                            ]);

                            Notification::make()
                                ->title('Kehadiran Diperbarui')
                                ->body(
                                    $record->has_attended 
                                        ? "{$record->name} berhasil ditandai hadir." 
                                        : "Kehadiran {$record->name} berhasil dibatalkan."
                                )
                                ->success()
                                ->send();
                        }),
                    
                    Action::make('preview_payment')
                        ->label('Preview Bukti Bayar')
                        ->icon('heroicon-o-photo')
                        ->color('info')
                        ->url(fn(Registration $record) => $record->payment_proof_path)
                        ->openUrlInNewTab()
                        ->visible(fn (Registration $record) => !empty($record->payment_proof)),
                    
                    Action::make('preview_qr')
                        ->label('Preview QR Code')
                        ->icon('heroicon-s-qr-code')
                        ->color('info')
                        ->url(fn(Registration $record) => $record->qr_path)
                        ->openUrlInNewTab()
                        ->visible(fn (Registration $record) => !empty($record->qr_path)),
                    
                    Action::make('send_qr')
                        ->label('Kirim QR ke WhatsApp')
                        ->icon('heroicon-o-paper-airplane')
                        ->color('success')
                        ->requiresConfirmation()
                        ->modalHeading('Kirim QR Code')
                        ->modalDescription('Kirim QR code yang sudah ada ke WhatsApp pendaftar?')
                        ->action(function (Registration $record) {
                            if (empty($record->qr_path)) {
                                Notification::make()
                                    ->title('Gagal Mengirim')
                                    ->body("QR code untuk {$record->name} belum tersedia.")
                                    ->danger()
                                    ->send();
                                return;
                            }

                            if (!$record->phone) {
                                Notification::make()
                                    ->title('Gagal Mengirim')
                                    ->body("Pendaftar {$record->name} tidak memiliki nomor WhatsApp.")
                                    ->warning()
                                    ->send();
                                return;
                            }

                            $record->update([
                                'is_approved' => true,
                                'approved_at' => now(),
                            ]);

                            SendQrToWhatsapp::dispatch($record);
                            
                            Notification::make()
                                ->title('QR Sedang Dikirim')
                                ->body("QR code untuk {$record->name} sedang dikirim ke WhatsApp.")
                                ->success()
                                ->send();
                        })
                        ->visible(fn (Registration $record) => !$record->is_approved && !empty($record->qr_path)),
                    
                    Action::make('resend_qr')
                        ->label('Kirim Ulang QR')
                        ->icon('heroicon-o-arrow-path')
                        ->color('warning')
                        ->requiresConfirmation()
                        ->modalHeading('Kirim Ulang QR Code')
                        ->modalDescription('Kirim ulang QR code ke WhatsApp pendaftar?')
                        ->action(function (Registration $record) {
                            if (empty($record->qr_path)) {
                                Notification::make()
                                    ->title('Gagal Mengirim')
                                    ->body("QR code untuk {$record->name} belum tersedia.")
                                    ->danger()
                                    ->send();
                                return;
                            }

                            if (!$record->phone) {
                                Notification::make()
                                    ->title('Gagal Mengirim')
                                    ->body("Pendaftar {$record->name} tidak memiliki nomor WhatsApp.")
                                    ->warning()
                                    ->send();
                                return;
                            }

                            SendQrToWhatsapp::dispatch($record);
                            
                            Notification::make()
                                ->title('QR Sedang Dikirim Ulang')
                                ->body("QR code untuk {$record->name} sedang dikirim ulang.")
                                ->success()
                                ->send();
                        })
                        ->visible(fn (Registration $record) => $record->is_approved && !empty($record->qr_path)),
                    
                    Tables\Actions\DeleteAction::make()->label('Pindahkan ke Sampah'),
                    Tables\Actions\RestoreAction::make(),
                    Tables\Actions\ForceDeleteAction::make()->label('Hapus Permanen'),
                ])
            ])
            ->headerActions([
                Action::make('export_all')
                    ->label('Export Semua Data')
                    ->icon('heroicon-o-arrow-down-tray')
                    ->color('success')
                    ->action(function () {
                        $records = Registration::with(['seat'])
                            ->orderBy('created_at', 'desc')
                            ->get();
                        
                        $filename = 'registrasi_semua_' . now()->format('Y-m-d_His') . '.xlsx';
                        
                        return Excel::download(
                            new RegistrationsExport($records),
                            $filename
                        );
                    }),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    BulkAction::make('export_excel')
                        ->label('Export ke Excel')
                        ->icon('heroicon-o-arrow-down-tray')
                        ->color('success')
                        ->action(function (Collection $records) {
                            $filename = 'registrasi_' . now()->format('Y-m-d_His') . '.xlsx';
                            
                            return Excel::download(
                                new RegistrationsExport($records),
                                $filename
                            );
                        })
                        ->deselectRecordsAfterCompletion(),

                    BulkAction::make('mark_attended_bulk')
                        ->label('Tandai Hadir')
                        ->icon('heroicon-o-check-circle')
                        ->color('success')
                        ->requiresConfirmation()
                        ->modalHeading('Tandai Hadir Massal')
                        ->modalDescription('Tandai semua pendaftar terpilih sebagai hadir?')
                        ->action(function (Collection $records) {
                            $marked = 0;
                            
                            $records->each(function (Registration $record) use (&$marked) {
                                if (!$record->has_attended) {
                                    $record->update([
                                        'has_attended' => true,
                                        'attended_at' => now(),
                                    ]);
                                    $marked++;
                                }
                            });

                            Notification::make()
                                ->title('Kehadiran Diperbarui')
                                ->body("{$marked} pendaftar berhasil ditandai hadir.")
                                ->success()
                                ->send();
                        }),

                    BulkAction::make('cancel_attended_bulk')
                        ->label('Batalkan Kehadiran')
                        ->icon('heroicon-o-x-circle')
                        ->color('danger')
                        ->requiresConfirmation()
                        ->modalHeading('Batalkan Kehadiran Massal')
                        ->modalDescription('Batalkan kehadiran untuk semua pendaftar terpilih?')
                        ->action(function (Collection $records) {
                            $cancelled = 0;
                            
                            $records->each(function (Registration $record) use (&$cancelled) {
                                if ($record->has_attended) {
                                    $record->update([
                                        'has_attended' => false,
                                        'attended_at' => null,
                                    ]);
                                    $cancelled++;
                                }
                            });

                            Notification::make()
                                ->title('Kehadiran Dibatalkan')
                                ->body("{$cancelled} kehadiran berhasil dibatalkan.")
                                ->success()
                                ->send();
                        }),

                    BulkAction::make('send_qr_bulk')
                        ->label('Kirim QR ke WhatsApp')
                        ->icon('heroicon-o-paper-airplane')
                        ->color('success')
                        ->requiresConfirmation()
                        ->modalHeading('Kirim QR Code')
                        ->modalDescription('Kirim QR code pendaftar terpilih ke WhatsApp mereka?')
                        ->action(function (Collection $records) {
                            $sent = 0;
                            $failed = 0;
                            $noQr = 0;
                            $noPhone = 0;
                            
                            $records->each(function (Registration $record) use (&$sent, &$failed, &$noQr, &$noPhone) {
                                if ($record->is_approved) {
                                    return;
                                }

                                if (empty($record->qr_path)) {
                                    $noQr++;
                                    return;
                                }

                                if (!$record->phone) {
                                    $noPhone++;
                                    return;
                                }

                                try {
                                    $record->update([
                                        'is_approved' => true,
                                        'approved_at' => now(),
                                    ]);

                                    SendQrToWhatsapp::dispatch($record);
                                    $sent++;
                                } catch (\Exception $e) {
                                    $failed++;
                                }
                            });
                            
                            $message = "{$sent} QR code sedang dikirim.";
                            if ($noQr > 0) $message .= " {$noQr} QR belum tersedia.";
                            if ($noPhone > 0) $message .= " {$noPhone} tanpa nomor WhatsApp.";
                            if ($failed > 0) $message .= " {$failed} gagal.";

                            Notification::make()
                                ->title('Proses Pengiriman Selesai')
                                ->body($message)
                                ->success()
                                ->send();
                        }),

                    Tables\Actions\DeleteBulkAction::make()->label('Pindahkan ke Sampah'),
                    Tables\Actions\ForceDeleteBulkAction::make()->label('Hapus Permanen'),
                    Tables\Actions\RestoreBulkAction::make(),
                ]),
            ]);
    }

    public static function getRelations(): array
    {
        return [];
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
        return static::getModel()::where('is_approved', false)->count() ?: null;
    }

    public static function getNavigationBadgeColor(): ?string
    {
        return 'warning';
    }

    public static function getEloquentQuery(): Builder
    {
        return parent::getEloquentQuery()
            ->withoutGlobalScopes([
                SoftDeletingScope::class,
            ]);
    }
}
<?php

    namespace App\Filament\Admin\Resources;

    use App\Filament\Admin\Resources\RegistrationResource\Pages;
    use App\Jobs\GenerateQr;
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
    use Maatwebsite\Excel\Facades\Excel;
    use App\Exports\RegistrationsExport;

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

                            Select::make('bow_main_category')
                                ->label('Kategori Utama Busur')
                                ->options([
                                    'compound' => 'Compound',
                                    'recurve' => 'Recurve',
                                    'traditional' => 'Traditional',
                                ])
                                ->reactive()
                                ->nullable()
                                ->visible(fn($get) => $get('has_bow') === 'yes'),

                            Select::make('bow_category')
                                ->label('Detail Kategori Busur')
                                ->options(function ($get) {
                                    $mainCategory = $get('bow_main_category');

                                    if ($mainCategory === 'compound') {
                                        return [
                                            'compound-target' => 'Compound - Target',
                                            'compound-hunting' => 'Compound - Hunting',
                                        ];
                                    }

                                    if ($mainCategory === 'recurve') {
                                        return [
                                            'recurve-wooden' => 'Recurve - Wooden',
                                            'recurve-olympic' => 'Recurve - Olympic',
                                            'recurve-hunting' => 'Recurve - Hunting',
                                            'recurve-barebow' => 'Recurve - Barebow',
                                            'recurve-recreational' => 'Recurve - Recreational',
                                        ];
                                    }

                                    if ($mainCategory === 'traditional') {
                                        return [
                                            'traditional-horsebow' => 'Traditional - Horsebow',
                                            'traditional-jemparing' => 'Traditional - Jemparing',
                                        ];
                                    }

                                    return [];
                                })
                                ->searchable()
                                ->nullable()
                                ->visible(fn($get) => $get('has_bow') === 'yes' && $get('bow_main_category') !== null)
                                ->columnSpanFull(),
                        ]),

                    FormSection::make('Data Pembayaran')
                        ->columns(2)
                        ->schema([
                            TextInput::make('order_id')
                                ->label('Order ID')
                                ->disabled()
                                ->dehydrated(false)
                                ->visible(fn($record) => $record !== null),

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
                                ->visible(fn($get) => $get('payment_status') === 'paid'),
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

                    TextColumn::make('club')
                        ->label('Club')
                        ->searchable()
                        ->sortable()
                        ->wrap()
                        ->limit(25)
                        ->toggleable(),

                    TextColumn::make('shirt_size')
                        ->label('Ukuran Baju')
                        ->badge()
                        ->color('gray')
                        ->sortable()
                        ->toggleable(),

                    TextColumn::make('bow_category')
                        ->label('Kategori Panah')
                        ->badge()
                        ->color(fn(?string $state): string => match (true) {
                            str_starts_with($state ?? '', 'compound') => 'info',
                            str_starts_with($state ?? '', 'recurve') => 'success',
                            str_starts_with($state ?? '', 'traditional') => 'warning',
                            default => 'gray',
                        })
                        ->formatStateUsing(fn(?string $state): string => match ($state) {
                            'compound-target' => 'Compound - Target',
                            'compound-hunting' => 'Compound - Hunting',
                            'recurve-wooden' => 'Recurve - Wooden',
                            'recurve-olympic' => 'Recurve - Olympic',
                            'recurve-hunting' => 'Recurve - Hunting',
                            'recurve-barebow' => 'Recurve - Barebow',
                            'recurve-recreational' => 'Recurve - Recreational',
                            'traditional-horsebow' => 'Traditional - Horsebow',
                            'traditional-jemparing' => 'Traditional - Jemparing',
                            default => '-',
                        })
                        ->sortable()
                        ->searchable()
                        ->toggleable(),

                    TextColumn::make('order_id')
                        ->label('Order ID')
                        ->searchable()
                        ->copyable()
                        ->toggleable()
                        ->toggledHiddenByDefault()
                        ->limit(20)
                        ->placeholder('-'),

                    TextColumn::make('bill_no')
                        ->label('Bill No')
                        ->searchable()
                        ->copyable()
                        ->toggleable()
                        ->toggledHiddenByDefault()
                        ->placeholder('-'),

                    TextColumn::make('trx_id')
                        ->label('TRX ID')
                        ->searchable()
                        ->copyable()
                        ->copyMessage('TRX ID berhasil disalin')
                        ->toggleable()
                        ->badge()
                        ->color('info')
                        ->placeholder('-')
                        ->formatStateUsing(fn(?string $state): string => 
                            $state ? (strlen($state) > 20 ? substr($state, 0, 20) . '...' : $state) : '-'
                        )
                        ->tooltip(fn(?string $state): string => $state ?? 'Belum ada TRX ID'),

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

                    TextColumn::make('amount')
                        ->label('Jumlah')
                        ->money('IDR')
                        ->sortable()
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
                        ->tooltip(fn(Registration $record): string => 
                            $record->is_approved 
                                ? 'QR sudah dikirim' 
                                : 'QR belum dikirim'
                        ),

                    IconColumn::make('has_attended')
                        ->label('Kehadiran Event')
                        ->boolean()
                        ->trueIcon('heroicon-o-check-circle')
                        ->falseIcon('heroicon-o-x-circle')
                        ->trueColor('success')
                        ->falseColor('danger')
                        ->sortable()
                        ->tooltip(fn(Registration $record): string => 
                            $record->has_attended 
                                ? 'Event: ' . $record->attended_at?->format('d M Y H:i')
                                : 'Belum hadir event'
                        ),

                    IconColumn::make('has_trial_attended')
                        ->label(' Free Trial')
                        ->boolean()
                        ->trueIcon('heroicon-o-check-circle')
                        ->falseIcon('heroicon-o-x-circle')
                        ->trueColor('info')
                        ->falseColor('gray')
                        ->sortable()
                        ->tooltip(fn(Registration $record): string => 
                            $record->has_trial_attended 
                                ? 'Trial: ' . $record->trial_attended_at?->format('d M Y H:i')
                                : 'Belum trial'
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
                        ->label('Kategori Panah')
                        ->options([
                            'compound-target' => 'Compound - Target',
                            'compound-hunting' => 'Compound - Hunting',
                            'recurve-wooden' => 'Recurve - Wooden',
                            'recurve-olympic' => 'Recurve - Olympic',
                            'recurve-hunting' => 'Recurve - Hunting',
                            'recurve-barebow' => 'Recurve - Barebow',
                            'recurve-recreational' => 'Recurve - Recreational',
                            'traditional-horsebow' => 'Traditional - Horsebow',
                            'traditional-jemparing' => 'Traditional - Jemparing',
                        ])
                        ->multiple(),

                    SelectFilter::make('shirt_size')
                        ->label('Ukuran Baju')
                        ->options([
                            'S' => 'S',
                            'M' => 'M',
                            'L' => 'L',
                            'XL' => 'XL',
                            'XXL' => 'XXL',
                            'XXXL' => 'XXXL',
                        ])
                        ->multiple(),

                    TernaryFilter::make('is_approved')
                        ->label('Status QR')
                        ->placeholder('Semua')
                        ->trueLabel('Sudah Dikirim')
                        ->falseLabel('Belum Dikirim'),

                    TernaryFilter::make('has_attended')
                        ->label('Kehadiran Event')
                        ->placeholder('Semua')
                        ->trueLabel('Sudah Hadir')
                        ->falseLabel('Belum Hadir'),

                    TernaryFilter::make('has_trial_attended')
                        ->label('Kehadiran Trial')
                        ->placeholder('Semua')
                        ->trueLabel('Sudah Trial')
                        ->falseLabel('Belum Trial'),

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
                                        TextEntry::make('bow_main_category_label')
                                            ->label('Kategori Utama')
                                            ->badge(),
                                        TextEntry::make('bow_category_label')
                                            ->label('Detail Kategori')
                                            ->badge()
                                            ->color(fn(Registration $record): string => match (true) {
                                                str_starts_with($record->bow_category ?? '', 'compound') => 'info',
                                                str_starts_with($record->bow_category ?? '', 'recurve') => 'success',
                                                str_starts_with($record->bow_category ?? '', 'traditional') => 'warning',
                                                default => 'gray',
                                            })
                                            ->columnSpanFull(),
                                    ])
                                    ->visible(fn(Registration $record) => $record->has_bow === 'yes'),

                                InfoListSection::make('Informasi Pembayaran')
                                    ->columns(2)
                                    ->schema([
                                        TextEntry::make('order_id')
                                            ->label('Order ID')
                                            ->copyable()
                                            ->default('-'),

                                        TextEntry::make('bill_no')
                                            ->label('Bill No (Faspay)')
                                            ->copyable()
                                            ->badge()
                                            ->color('warning')
                                            ->default('-'),

                                        TextEntry::make('trx_id')
                                            ->label('Transaction ID')
                                            ->copyable()
                                            ->badge()
                                            ->color('info')
                                            ->default('-')
                                            ->columnSpanFull(),

                                        TextEntry::make('amount')
                                            ->label('Jumlah')
                                            ->money('IDR'),

                                        TextEntry::make('payment_channel_name')
                                            ->label('Metode Pembayaran')
                                            ->badge()
                                            ->default('-'),

                                        TextEntry::make('payment_status_label')
                                            ->label('Status Pembayaran')
                                            ->badge()
                                            ->color(fn(Registration $record): string => $record->payment_status_color),

                                        TextEntry::make('paid_at')
                                            ->label('Dibayar Pada')
                                            ->dateTime('d M Y, H:i')
                                            ->placeholder('Belum dibayar'),
                                    ]),

                                InfoListSection::make('QR Code')
                                    ->schema([
                                        ImageEntry::make('qr_full_path')
                                            ->label('QR Code')
                                            ->height(300),
                                    ]),

                                InfoListSection::make('Status')
                                    ->columns(3)
                                    ->schema([
                                        IconEntry::make('has_attended')
                                            ->label('Status Kehadiran Event')
                                            ->boolean(),
                                        TextEntry::make('attended_at')
                                            ->label('Hadir Event Pada')
                                            ->dateTime('d M Y, H:i')
                                            ->default('Belum hadir'),

                                        IconEntry::make('has_trial_attended')
                                            ->label('Status Kehadiran Trial')
                                            ->boolean(),
                                        TextEntry::make('trial_attended_at')
                                            ->label('Hadir Trial Pada')
                                            ->dateTime('d M Y, H:i')
                                            ->default('Belum trial'),

                                        IconEntry::make('is_approved')
                                            ->label('Status Pengiriman QR')
                                            ->boolean(),
                                        TextEntry::make('approved_at')
                                            ->label('Dikirim Pada')
                                            ->dateTime('d M Y, H:i')
                                            ->default('Belum dikirim'),
                                    ]),
                            ]),

                        Tables\Actions\EditAction::make(),

                        Action::make('generate_qr')
                            ->label('Generate QR')
                            ->icon('heroicon-o-qr-code')
                            ->color('info')
                            ->requiresConfirmation()
                            ->modalHeading('Generate QR Code')
                            ->modalDescription(fn(Registration $record) => "Generate QR code untuk {$record->name}?")
                            ->modalSubmitActionLabel('Ya, Generate')
                            ->action(function (Registration $record) {
                                GenerateQr::dispatch($record);
                                Notification::make()
                                    ->title('QR Code Sedang Dibuat')
                                    ->body("QR code untuk {$record->name} sedang diproses")
                                    ->success()
                                    ->send();
                            }),

                        Action::make('view_qr')
                            ->label('Lihat QR')
                            ->icon('heroicon-o-eye')
                            ->color('gray')
                            ->url(fn(Registration $record) => $record->qr_path)
                            ->openUrlInNewTab()
                            ->visible(fn(Registration $record) => !empty($record->qr_path)),

                        Action::make('mark_as_paid')
                            ->label('Tandai Lunas')
                            ->icon('heroicon-o-banknotes')
                            ->color('success')
                            ->requiresConfirmation()
                            ->modalHeading('Konfirmasi Pembayaran')
                            ->modalDescription(fn(Registration $record) => "Tandai pembayaran {$record->name} sebagai lunas?")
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
                            ->visible(fn(Registration $record) => $record->payment_status !== 'paid'),

                        Action::make('send_qr')
                            ->label('Kirim QR')
                            ->icon('heroicon-o-paper-airplane')
                            ->color('success')
                            ->requiresConfirmation()
                            ->modalHeading('Kirim QR Code')
                            ->modalDescription(fn(Registration $record) => "Kirim QR code ke {$record->phone}?")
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
                            ->visible(fn(Registration $record) => !$record->is_approved && !empty($record->qr_path)),

                        Action::make('approve_attendance')
                            ->label('Approve Kehadiran Event')
                            ->icon('heroicon-o-check-badge')
                            ->color('success')
                            ->requiresConfirmation()
                            ->modalHeading('Approve Kehadiran Event')
                            ->modalDescription(fn(Registration $record) => "Approve kehadiran event {$record->name}?")
                            ->modalSubmitActionLabel('Ya, Approve')
                            ->modalIcon('heroicon-o-check-circle')
                            ->action(function (Registration $record) {
                                $record->update([
                                    'has_attended' => true,
                                    'attended_at' => now(),
                                ]);
                                Notification::make()
                                    ->title('Kehadiran Event Berhasil')
                                    ->body("{$record->name} telah hadir event pada " . now()->format('d M Y H:i'))
                                    ->success()
                                    ->duration(5000)
                                    ->send();
                            })
                            ->visible(fn(Registration $record) => !$record->has_attended),

                        Action::make('cancel_attendance')
                            ->label('Batalkan Kehadiran Event')
                            ->icon('heroicon-o-x-circle')
                            ->color('danger')
                            ->requiresConfirmation()
                            ->modalHeading('Batalkan Kehadiran Event')
                            ->modalDescription(fn(Registration $record) => "Batalkan kehadiran event {$record->name}?")
                            ->modalSubmitActionLabel('Ya, Batalkan')
                            ->modalIcon('heroicon-o-exclamation-triangle')
                            ->action(function (Registration $record) {
                                $record->update([
                                    'has_attended' => false,
                                    'attended_at' => null,
                                ]);
                                Notification::make()
                                    ->title('Kehadiran Event Dibatalkan')
                                    ->body("Kehadiran event {$record->name} telah dibatalkan")
                                    ->warning()
                                    ->duration(5000)
                                    ->send();
                            })
                            ->visible(fn(Registration $record) => $record->has_attended),

                        Action::make('approve_trial_attendance')
                            ->label('Approve Trial')
                            ->icon('heroicon-o-check-badge')
                            ->color('info')
                            ->requiresConfirmation()
                            ->modalHeading('Approve Kehadiran Free Trial')
                            ->modalDescription(fn(Registration $record) => "Approve kehadiran trial {$record->name}?")
                            ->modalSubmitActionLabel('Ya, Approve Trial')
                            ->modalIcon('heroicon-o-check-circle')
                            ->action(function (Registration $record) {
                                $record->update([
                                    'has_trial_attended' => true,
                                    'trial_attended_at' => now(),
                                ]);
                                Notification::make()
                                    ->title('Kehadiran Trial Berhasil')
                                    ->body("{$record->name} telah hadir trial pada " . now()->format('d M Y H:i'))
                                    ->success()
                                    ->duration(5000)
                                    ->send();
                            })
                            ->visible(fn(Registration $record) => !$record->has_trial_attended),

                        Action::make('cancel_trial_attendance')
                            ->label('Batalkan Trial')
                            ->icon('heroicon-o-x-circle')
                            ->color('warning')
                            ->requiresConfirmation()
                            ->modalHeading('Batalkan Kehadiran Trial')
                            ->modalDescription(fn(Registration $record) => "Batalkan kehadiran trial {$record->name}?")
                            ->modalSubmitActionLabel('Ya, Batalkan')
                            ->modalIcon('heroicon-o-exclamation-triangle')
                            ->action(function (Registration $record) {
                                $record->update([
                                    'has_trial_attended' => false,
                                    'trial_attended_at' => null,
                                ]);
                                Notification::make()
                                    ->title('Kehadiran Trial Dibatalkan')
                                    ->body("Kehadiran trial {$record->name} telah dibatalkan")
                                    ->warning()
                                    ->duration(5000)
                                    ->send();
                            })
                            ->visible(fn(Registration $record) => $record->has_trial_attended),

                        Tables\Actions\DeleteAction::make(),
                    ])
                        ->label('Aksi')
                        ->icon('heroicon-m-ellipsis-vertical')
                        ->size('sm')
                        ->color('gray')
                        ->button(),
                ])

                ->headerActions([
        Tables\Actions\Action::make('export_excel')
            ->label('Export Excel')
            ->icon('heroicon-o-arrow-down-tray')
            ->color('success')
            ->action(function () {
                $records = static::getModel()::query()
                    ->with(['twilioLogs'])
                    ->orderBy('created_at', 'desc')
                    ->get();

                return Excel::download(
                    new RegistrationsExport($records),
                    'Registrasi_Panahan_' . now()->format('Y-m-d_His') . '.xlsx'
                );
            }),
    ])

                ->bulkActions([
                    Tables\Actions\BulkActionGroup::make([
                        BulkAction::make('generate_qr_bulk')
                            ->label('Generate QR Massal')
                            ->icon('heroicon-o-qr-code')
                            ->color('info')
                            ->requiresConfirmation()
                            ->modalHeading('Generate QR Code Massal')
                            ->modalDescription('Generate QR code untuk semua peserta yang dipilih?')
                            ->action(function (Collection $records) {
                                $generated = 0;
                                $records->each(function (Registration $record) use (&$generated) {
                                    GenerateQr::dispatch($record);
                                    $generated++;
                                });
                                Notification::make()
                                    ->title("{$generated} QR code sedang diproses")
                                    ->body("QR code akan segera tersedia")
                                    ->success()
                                    ->send();
                            }),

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
                            ->label('Blast QR ke WhatsApp')
                            ->icon('heroicon-o-paper-airplane')
                            ->color('success')
                            ->requiresConfirmation()
                            ->modalHeading('Blast QR Code ke WhatsApp')
                            ->modalDescription('Kirim QR code ke WhatsApp untuk semua peserta yang dipilih?')
                            ->modalSubmitActionLabel('Ya, Kirim Semua')
                            ->action(function (Collection $records) {
                                $sent = 0;
                                $skipped = 0;
                                $records->each(function (Registration $record) use (&$sent, &$skipped) {
                                    if (!empty($record->qr_path)) {
                                        if (!$record->is_approved) {
                                            $record->update([
                                                'is_approved' => true,
                                                'approved_at' => now()
                                            ]);
                                        }
                                        SendQrToWhatsapp::dispatch($record);
                                        $sent++;
                                    } else {
                                        $skipped++;
                                    }
                                });
                                $message = "{$sent} QR code sedang dikirim ke WhatsApp";
                                if ($skipped > 0) {
                                    $message .= " ({$skipped} dilewati karena QR belum tersedia)";
                                }
                                Notification::make()
                                    ->title('Blast QR Berhasil')
                                    ->body($message)
                                    ->success()
                                    ->duration(7000)
                                    ->send();
                            }),

                        BulkAction::make('approve_attendance_bulk')
                            ->label('Approve Kehadiran Event')
                            ->icon('heroicon-o-check-badge')
                            ->color('success')
                            ->requiresConfirmation()
                            ->modalHeading('Approve Kehadiran Event Massal')
                            ->modalDescription('Approve kehadiran event untuk semua peserta yang dipilih?')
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
                                    ->title("{$approved} kehadiran event berhasil diapprove")
                                    ->success()
                                    ->send();
                            }),

                        BulkAction::make('approve_trial_bulk')
                            ->label('Approve Trial Massal')
                            ->icon('heroicon-o-check-badge')
                            ->color('info')
                            ->requiresConfirmation()
                            ->modalHeading('Approve Kehadiran Trial Massal')
                            ->modalDescription('Approve kehadiran trial untuk semua peserta yang dipilih?')
                            ->action(function (Collection $records) {
                                $approved = 0;
                                $records->each(function (Registration $record) use (&$approved) {
                                    if (!$record->has_trial_attended) {
                                        $record->update([
                                            'has_trial_attended' => true,
                                            'trial_attended_at' => now(),
                                        ]);
                                        $approved++;
                                    }
                                });
                                Notification::make()
                                    ->title("{$approved} kehadiran trial berhasil diapprove")
                                    ->success()
                                    ->send();
                            }),

                        BulkAction::make('cancel_trial_bulk')
                            ->label('Batalkan Trial Massal')
                            ->icon('heroicon-o-x-circle')
                            ->color('warning')
                            ->requiresConfirmation()
                            ->modalHeading('Batalkan Kehadiran Trial Massal')
                            ->modalDescription('Batalkan kehadiran trial untuk semua peserta yang dipilih?')
                            ->action(function (Collection $records) {
                                $cancelled = 0;
                                $records->each(function (Registration $record) use (&$cancelled) {
                                    if ($record->has_trial_attended) {
                                        $record->update([
                                            'has_trial_attended' => false,
                                            'trial_attended_at' => null,
                                        ]);
                                        $cancelled++;
                                    }
                                });
                                Notification::make()
                                    ->title("{$cancelled} kehadiran trial dibatalkan")
                                    ->warning()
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
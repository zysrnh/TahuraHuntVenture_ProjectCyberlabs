<?php

namespace App\Exports;

use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\FromCollection;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithStyles;
use Maatwebsite\Excel\Concerns\WithColumnWidths;
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

class RegistrationsExport implements FromCollection, WithHeadings, WithMapping, WithStyles, WithColumnWidths
{
    protected Collection $collection;

    public function __construct(Collection $collection)
    {
        $this->collection = $collection;
    }

    public function collection()
    {
        return $this->collection;
    }

    public function headings(): array
    {
        return [
            'Kode Unik',
            'Nama Lengkap',
            'No WhatsApp',
            'Club',
            'Jenis Kelamin',
            'Domisili',
            'Tanggal Lahir',
            'Usia',
            'Ukuran Baju',
            'Membawa Busur',
            'Kategori Utama',
            'Detail Kategori',
            'Order ID',
            'Bill No',
            'TRX ID',
            'Jumlah Pembayaran',
            'Status Pembayaran',
            'Tanggal Bayar',
            'Metode Pembayaran',
            'Status QR',
            'Tanggal Kirim QR',
            'Kehadiran Event',
            'Waktu Hadir Event',
            'Kehadiran Trial',
            'Waktu Hadir Trial',
            'Tanggal Registrasi',
        ];
    }

    public function map($registration): array
    {
        // Hitung usia
        $age = '-';
        if ($registration->birth_date) {
            $age = \Carbon\Carbon::parse($registration->birth_date)->age;
        }

        // Format kategori busur
        $bowCategory = '-';
        if ($registration->bow_category) {
            $bowCategory = match ($registration->bow_category) {
                'compound-target' => 'Compound - Target',
                'compound-hunting' => 'Compound - Hunting',
                'recurve-wooden' => 'Recurve - Wooden',
                'recurve-olympic' => 'Recurve - Olympic',
                'recurve-hunting' => 'Recurve - Hunting',
                'recurve-barebow' => 'Recurve - Barebow',
                'recurve-recreational' => 'Recurve - Recreational',
                'traditional-horsebow' => 'Traditional - Horsebow',
                'traditional-jemparing' => 'Traditional - Jemparing',
                default => $registration->bow_category,
            };
        }

        return [
            $registration->unique_code ?? '-',
            $registration->name ?? '-',
            $registration->phone ? "'" . $registration->phone : '-',
            $registration->club ?? '-',
            $registration->gender === 'male' ? 'Laki-laki' : 'Perempuan',
            $registration->domicile ?? '-',
            $registration->birth_date 
                ? \Carbon\Carbon::parse($registration->birth_date)->format('d-m-Y') 
                : '-',
            $age . ' tahun',
            $registration->shirt_size ?? '-',
            $registration->has_bow === 'yes' ? 'Ya' : 'Tidak',
            $registration->bow_main_category 
                ? ucfirst($registration->bow_main_category) 
                : '-',
            $bowCategory,
            $registration->order_id ?? '-',
            $registration->bill_no ?? '-',
            $registration->trx_id ?? '-',
            $registration->amount 
                ? 'Rp ' . number_format($registration->amount, 0, ',', '.') 
                : '-',
            match($registration->payment_status) {
                'paid' => 'Lunas',
                'pending' => 'Pending',
                'failed' => 'Gagal',
                'expired' => 'Expired',
                'cancelled' => 'Batal',
                default => '-'
            },
            $registration->paid_at 
                ? \Carbon\Carbon::parse($registration->paid_at)->timezone('Asia/Jakarta')->format('d-m-Y H:i') 
                : '-',
            $registration->payment_channel_name ?? '-',
            $registration->is_approved ? 'Sudah Dikirim' : 'Belum Dikirim',
            $registration->approved_at 
                ? \Carbon\Carbon::parse($registration->approved_at)->timezone('Asia/Jakarta')->format('d-m-Y H:i') 
                : '-',
            $registration->has_attended ? 'Hadir' : 'Belum Hadir',
            $registration->attended_at 
                ? \Carbon\Carbon::parse($registration->attended_at)->timezone('Asia/Jakarta')->format('d-m-Y H:i') 
                : '-',
            $registration->has_trial_attended ? 'Hadir' : 'Belum Hadir',
            $registration->trial_attended_at 
                ? \Carbon\Carbon::parse($registration->trial_attended_at)->timezone('Asia/Jakarta')->format('d-m-Y H:i') 
                : '-',
            $registration->created_at 
                ? \Carbon\Carbon::parse($registration->created_at)->timezone('Asia/Jakarta')->format('d-m-Y H:i') 
                : '-',
        ];
    }

    public function styles(Worksheet $sheet)
    {
        return [
            1 => [
                'font' => [
                    'bold' => true,
                    'size' => 12,
                    'color' => ['rgb' => 'FFFFFF'],
                ],
                'fill' => [
                    'fillType' => \PhpOffice\PhpSpreadsheet\Style\Fill::FILL_SOLID,
                    'startColor' => ['rgb' => '4472C4'],
                ],
            ],
        ];
    }

    public function columnWidths(): array
    {
        return [
            'A' => 12,  // Kode Unik
            'B' => 25,  // Nama Lengkap
            'C' => 18,  // No WhatsApp
            'D' => 25,  // Club
            'E' => 15,  // Jenis Kelamin
            'F' => 20,  // Domisili
            'G' => 15,  // Tanggal Lahir
            'H' => 12,  // Usia
            'I' => 12,  // Ukuran Baju
            'J' => 15,  // Membawa Busur
            'K' => 15,  // Kategori Utama
            'L' => 25,  // Detail Kategori
            'M' => 20,  // Order ID
            'N' => 20,  // Bill No
            'O' => 25,  // TRX ID
            'P' => 18,  // Jumlah Pembayaran
            'Q' => 18,  // Status Pembayaran
            'R' => 18,  // Tanggal Bayar
            'S' => 20,  // Metode Pembayaran
            'T' => 18,  // Status QR
            'U' => 18,  // Tanggal Kirim QR
            'V' => 18,  // Kehadiran Event
            'W' => 18,  // Waktu Hadir Event
            'X' => 18,  // Kehadiran Trial
            'Y' => 18,  // Waktu Hadir Trial
            'Z' => 18,  // Tanggal Registrasi
        ];
    }
}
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
            'Nomor WhatsApp',
            'Nama Perusahaan/Brand',
            'Klasifikasi Usaha',
            'Tipe Barang/Jasa',
            'Sponsor Yang Mengundang',
            'Status Pengiriman QR',
            'Tanggal Pengiriman QR',
            'Status Kehadiran',
            'Waktu Hadir',
            'Tanggal Registrasi',
        ];
    }

    public function map($registration): array
    {
        return [
            $registration->unique_code ?? '-',
            $registration->name,
            $registration->phone ? "'" . $registration->phone : '-', // tampil sesuai input, aman dari scientific notation
            $registration->company_name,
            match($registration->business_classification) {
                'umkm' => 'UMKM',
                'menengah' => 'Menengah',
                'besar' => 'Besar',
                default => ucfirst($registration->business_classification ?? '-')
            },
            match($registration->business_type) {
                'barang' => 'Barang',
                'jasa' => 'Jasa',
                default => ucfirst($registration->business_type ?? '-')
            },
            $registration->sponsor_name ?? '-',
            $registration->is_approved ? 'Sudah Dikirim' : 'Belum Dikirim',
            $registration->approved_at 
                ? \Carbon\Carbon::parse($registration->approved_at)->timezone('Asia/Jakarta')->format('d-m-Y H:i') 
                : '-',
            $registration->has_attended ? 'Hadir' : 'Belum Hadir',
            $registration->attended_at 
                ? \Carbon\Carbon::parse($registration->attended_at)->timezone('Asia/Jakarta')->format('d-m-Y H:i') 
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
            'A' => 15, // Kode Unik
            'B' => 30, // Nama Lengkap
            'C' => 20, // Nomor WhatsApp
            'D' => 30, // Nama Perusahaan
            'E' => 20, // Klasifikasi Usaha
            'F' => 20, // Tipe Barang/Jasa
            'G' => 25, // Sponsor
            'H' => 20, // Status Pengiriman QR
            'I' => 20, // Tanggal Pengiriman QR
            'J' => 20, // Status Kehadiran
            'K' => 20, // Waktu Hadir
            'L' => 20, // Tanggal Registrasi
        ];
    }
}
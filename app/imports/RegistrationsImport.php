<?php

namespace App\Imports;

use App\Models\Registration;
use App\Jobs\GenerateQr;
use Maatwebsite\Excel\Concerns\ToModel;
use Maatwebsite\Excel\Concerns\WithHeadingRow;
use Maatwebsite\Excel\Concerns\WithChunkReading;
use Maatwebsite\Excel\Concerns\RemembersRowNumber;

class RegistrationsImport implements ToModel, WithHeadingRow, WithChunkReading
{
    use RemembersRowNumber;

    protected string $type;

    public function __construct(string $type)
    {
        $this->type = $type;
    }

    public function model(array $row)
    {
        // Logika validasi dan pencarian nama kolom yang fleksibel
        $delegateName = trim($row['full_name_of_1st_delegate'] ?? $row['name_of_1st_delegate'] ?? '');
        $invalidNames = ['no', '-', 'n/a', ''];

        if ($this->getRowNumber() <= 1 || strlen($delegateName) < 3 || in_array(strtolower($delegateName), $invalidNames)) {
            return null;
        }

        $companyName = $row['company_name_brand_company'] ?? $row['company_namebrand'] ?? null;
        $province = $row['province_dpd'] ?? $row['province'] ?? $row['province_of_office'] ?? null;

        // Delegasi Pertama
        $registration1 = Registration::firstOrCreate(
            ['name' => $delegateName, 'company_name' => $companyName],
            [
                'type'                      => $this->type,
                'job_title'                 => $row['job_title'] ?? null,
                'phone'                     => $this->normalizeInternationalPhone($row['whatsapp_number'] ?? $row['mobilephone_whatsapp'] ?? null),
                'company_address'           => $row['office_address'] ?? $row['company_office_address'] ?? null,
                'province'                  => $province,
                'nature_of_business'        => $row['nature_of_business'] ?? null,
                'membership_organization'   => $row['membership_organisations'] ?? $row['membership_organizations'] ?? null,
                'is_approved'               => false,
                'approved_at'               => null,
            ]
        );

        if ($registration1->wasRecentlyCreated) {
            GenerateQr::dispatch($registration1);
        }

        // Co-Delegate
        $coDelegateName = trim($row['full_name_of_co_delegate_if_any'] ?? $row['full_name_of_2nd_delegate_if_any'] ?? '');
        if (strlen($coDelegateName) >= 3 && !in_array(strtolower($coDelegateName), $invalidNames)) {
            $registration2 = Registration::firstOrCreate(
                ['name' => $coDelegateName, 'company_name' => $companyName],
                [
                    'type'          => $this->type,
                    'phone'         => $this->normalizeInternationalPhone($row['whatsapp_number_co_delegate'] ?? null),
                    'job_title'     => 'Co-Delegate',
                    'province'      => $province,
                    'is_approved'   => false,
                    'approved_at'   => null,
                ]
            );

            if ($registration2->wasRecentlyCreated) {
                GenerateQr::dispatch($registration2);
            }
        }

        return null;
    }

    public function chunkSize(): int
    {
        return 200;
    }

    /**
     * Normalize international phone number
     * Supports phone numbers from all countries
     */
    private function normalizeInternationalPhone($phone)
    {
        if (!$phone) return null;

        // Remove all spaces, dashes, parentheses, and other non-digit characters except +
        $phone = preg_replace('/[^\d+]/', '', $phone);

        // If phone is empty after cleaning, return null
        if (empty($phone)) return null;

        // If phone already starts with +, validate and return
        if (str_starts_with($phone, '+')) {
            // Remove duplicate + signs if any
            $phone = '+' . ltrim(substr($phone, 1), '+');
            
            // Validate minimum length (country code + number should be at least 8 digits)
            if (strlen($phone) >= 9) { // + plus at least 8 digits
                return $phone;
            }
            return null;
        }

        // Handle Indonesian numbers (legacy support)
        if (preg_match('/^(62|0)/', $phone)) {
            // Remove Indonesian prefixes
            $phone = preg_replace('/^(62|0)/', '', $phone);
            return '+62' . $phone;
        }

        // Handle US/Canada numbers starting with 1
        if (preg_match('/^1[2-9]\d{9}$/', $phone)) {
            return '+' . $phone;
        }

        // Handle other international numbers
        // If number is long enough and doesn't start with 0, assume it already has country code
        if (strlen($phone) >= 10 && !str_starts_with($phone, '0')) {
            return '+' . $phone;
        }

        // For numbers starting with 0 or short numbers, we can't reliably determine country
        // Return the number as-is with + prefix for manual verification
        if (strlen($phone) >= 7) {
            return '+' . ltrim($phone, '0');
        }

        // If number is too short, return null
        return null;
    }
}
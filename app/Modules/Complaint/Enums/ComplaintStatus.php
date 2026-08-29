<?php

namespace App\Modules\Complaint\Enums;

enum ComplaintStatus: string
{
    case Submitted = 'SUBMITTED';
    case Verified = 'VERIFIED';
    case Processing = 'PROCESSING';
    case Completed = 'COMPLETED';
    case Rejected = 'REJECTED';

    public function label(): string
    {
        return match ($this) {
            self::Submitted => 'Diterima',
            self::Verified => 'Terverifikasi',
            self::Processing => 'Sedang Diproses',
            self::Completed => 'Selesai',
            self::Rejected => 'Ditolak',
        };
    }

    // Bagian visual diperlakukan konsisten: warna + teks + bentuk badge (DS 31), warna sebagai
    // token --color-{name} di CSS (DS 4-5). "tone" dipakai admin & publik.
    public function tone(): string
    {
        return match ($this) {
            self::Submitted => 'neutral',
            self::Verified => 'info',
            self::Processing => 'warning',
            self::Completed => 'success',
            self::Rejected => 'danger',
        };
    }

    public static function ordered(): array
    {
        return [self::Submitted, self::Verified, self::Processing, self::Completed, self::Rejected];
    }
}
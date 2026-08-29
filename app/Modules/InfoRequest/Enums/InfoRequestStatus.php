<?php

namespace App\Modules\InfoRequest\Enums;

enum InfoRequestStatus: string
{
    case Submitted = 'SUBMITTED';
    case Processing = 'PROCESSING';
    case Completed = 'COMPLETED';
    case Rejected = 'REJECTED';

    public function label(): string
    {
        return match ($this) {
            self::Submitted => 'Diterima',
            self::Processing => 'Sedang Diproses',
            self::Completed => 'Selesai',
            self::Rejected => 'Ditolak',
        };
    }

    public function tone(): string
    {
        return match ($this) {
            self::Submitted => 'neutral',
            self::Processing => 'warning',
            self::Completed => 'success',
            self::Rejected => 'danger',
        };
    }

    public static function ordered(): array
    {
        return [self::Submitted, self::Processing, self::Completed, self::Rejected];
    }
}
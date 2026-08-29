<?php

namespace App\Modules\Complaint\Support;

use Illuminate\Support\Str;

class TicketGenerator
{
    // ponytail: konflik 6-char random diserap loop retry (kecil kemungkinannya), collision
    // terakhir kali dicek oleh unique index DB.
    public static function ticket(): string
    {
        do {
            $ticket = 'TT-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6));
        } while (static::exists('ticket', $ticket));

        return $ticket;
    }

    public static function trackingCode(): string
    {
        do {
            $code = Str::upper(Str::random(6));
        } while (static::exists('tracking_code', $code));

        return $code;
    }

    private static function exists(string $column, string $value): bool
    {
        return \App\Modules\Complaint\Models\Complaint::query()->where($column, $value)->exists();
    }
}
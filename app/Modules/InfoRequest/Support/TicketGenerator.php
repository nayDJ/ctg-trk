<?php

namespace App\Modules\InfoRequest\Support;

use App\Modules\InfoRequest\Models\InfoRequest;
use Illuminate\Support\Str;

class TicketGenerator
{
    // ponytail: konflik 6-char random diserap loop retry; unique index DB jadi jaring terakhir.
    public static function ticket(): string
    {
        do {
            $ticket = 'PI-' . now()->format('Ymd') . '-' . Str::upper(Str::random(6));
        } while (InfoRequest::where('ticket', $ticket)->exists());

        return $ticket;
    }

    public static function trackingCode(): string
    {
        do {
            $code = Str::upper(Str::random(6));
        } while (InfoRequest::where('tracking_code', $code)->exists());

        return $code;
    }
}
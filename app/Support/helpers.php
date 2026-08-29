<?php

// Primitif masking data pelapor (PRD 6, 17.3). Nama/telepon/email tidak pernah
// ditampilkan penuh ke publik; hanya admin yang melihat data lengkap.

function mask_name(?string $name): string
{
    if ($name === null || $name === '') {
        return '—';
    }

    $words = preg_split('/\s+/', trim($name));
    $masked = array_map(fn (string $w) => mb_substr($w, 0, 1) . str_repeat('*', max(mb_strlen($w) - 1, 1)), $words);

    return implode(' ', $masked);
}

function mask_phone(?string $phone): string
{
    if ($phone === null || $phone === '') {
        return '—';
    }

    if (strlen($phone) <= 4) {
        return str_repeat('*', strlen($phone));
    }

    return substr($phone, 0, 4) . str_repeat('*', strlen($phone) - 7) . substr($phone, -3);
}

function mask_email(?string $email): string
{
    if ($email === null || $email === '') {
        return '—';
    }

    [$local, $domain] = array_pad(explode('@', $email, 2), 2, '?');

    return mb_substr($local, 0, 2) . str_repeat('*', max(mb_strlen($local) - 2, 1)) . '@' . mb_substr($domain, 0, 1) . '***';
}
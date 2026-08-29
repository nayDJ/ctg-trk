<?php

use App\Modules\Complaint\Http\Controllers\ComplaintWebhookController;
use Illuminate\Support\Facades\Route;

Route::post('/pengaduan/webhook', [ComplaintWebhookController::class, 'handle'])
    ->middleware('throttle:webhook');

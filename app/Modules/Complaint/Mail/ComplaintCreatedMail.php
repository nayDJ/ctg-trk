<?php

namespace App\Modules\Complaint\Mail;

use App\Modules\Complaint\Models\Complaint;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ComplaintCreatedMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(public Complaint $complaint) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Pengaduan Diterima - Tiket '.$this->complaint->ticket,
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.complaint-created',
        );
    }
}

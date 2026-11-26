<?php

declare(strict_types=1);

namespace App\Mail;

use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

final class EmailOtpMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public readonly string $code,
        public readonly string $purpose,
        public readonly int $expiresInMinutes,
        public readonly ?string $accountType = null,
    ) {}

    public function envelope(): Envelope
    {
        $role = in_array($this->accountType, ['BUYER', 'VENDOR', 'ADMIN'], true) ? ucfirst(strtolower($this->accountType)).' ' : '';

        return new Envelope(subject: 'Your MateryalPH '.$role.'verification code');
    }

    public function content(): Content
    {
        return new Content(
            view: 'mail.email-otp',
            with: [
                'code' => $this->code,
                'purpose' => $this->purpose,
                'expiresInMinutes' => $this->expiresInMinutes,
                'accountType' => $this->accountType,
            ],
        );
    }
}

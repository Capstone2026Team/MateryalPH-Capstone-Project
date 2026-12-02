<?php

declare(strict_types=1);

namespace App\Infrastructure\Notifications;

use App\Domain\Notifications\MailDeliveryException;
use App\Domain\Notifications\MailDeliveryPolicy;
use Illuminate\Support\Facades\Http;
use Symfony\Component\Mailer\SentMessage;
use Symfony\Component\Mailer\Transport\AbstractTransport;
use Symfony\Component\Mime\Address;
use Symfony\Component\Mime\Message;
use Symfony\Component\Mime\MessageConverter;
use Throwable;

/**
 * Brevo transactional HTTPS transport for hosts that block outbound SMTP.
 * Provider payloads, message bodies and the API key never enter exception chains.
 */
final class BrevoApiTransport extends AbstractTransport
{
    private const ENDPOINT = 'https://api.brevo.com/v3/smtp/email';

    public static function assertConfigured(): void
    {
        $key = config('services.brevo.api_key');
        $sender = config('mail.from.address');
        $timeout = config('mail.mailers.brevo.timeout');
        if (! is_string($key) || trim($key) === '' || strpbrk($key, "\r\n") !== false
            || ! is_string($sender) || filter_var($sender, FILTER_VALIDATE_EMAIL) === false
            || ! is_int($timeout) || $timeout < 1 || $timeout > 30
            || config('mail.mailers.brevo.transport') !== 'brevo'
            || (new MailDeliveryPolicy)->activationTime() === null) {
            throw new MailDeliveryException('MAIL_CONFIGURATION_INVALID');
        }
    }

    public function __toString(): string
    {
        return 'brevo';
    }

    protected function doSend(SentMessage $message): void
    {
        try {
            self::assertConfigured();
            $original = $message->getOriginalMessage();
            if (! $original instanceof Message) {
                throw new MailDeliveryException('MAIL_CONFIGURATION_INVALID');
            }
            $email = MessageConverter::toEmail($original);
            $from = $email->getFrom();
            $sender = (string) config('mail.from.address');
            if (count($from) !== 1 || strcasecmp($from[0]->getAddress(), $sender) !== 0
                || strcasecmp($message->getEnvelope()->getSender()->getAddress(), $sender) !== 0) {
                throw new MailDeliveryException('MAIL_CONFIGURATION_INVALID');
            }
            $html = $email->getHtmlBody();
            $text = $email->getTextBody();
            if (! is_string($html) && ! is_string($text)) {
                throw new MailDeliveryException('MAIL_CONFIGURATION_INVALID');
            }
            $payload = array_filter([
                'sender' => $this->address($from[0]),
                'to' => array_map($this->address(...), $email->getTo()),
                'cc' => array_map($this->address(...), $email->getCc()) ?: null,
                'bcc' => array_map($this->address(...), $email->getBcc()) ?: null,
                'replyTo' => ($email->getReplyTo()[0] ?? null) instanceof Address ? $this->address($email->getReplyTo()[0]) : null,
                'subject' => (string) $email->getSubject(),
                'htmlContent' => is_string($html) ? $html : null,
                'textContent' => is_string($text) ? $text : null,
                'attachment' => array_map(fn ($part): array => [
                    'name' => (string) ($part->getFilename() ?? 'attachment'),
                    'content' => base64_encode($part->getBody()),
                ], $email->getAttachments()) ?: null,
            ], fn ($value): bool => $value !== null);
            if ($payload['to'] === []) {
                throw new MailDeliveryException('MAIL_CONFIGURATION_INVALID');
            }

            // A timeout is ambiguous: never automatically replay a send that may have been accepted.
            $response = Http::acceptJson()->asJson()->connectTimeout(5)
                ->timeout((int) config('mail.mailers.brevo.timeout'))
                ->withOptions(['allow_redirects' => false])
                ->withHeaders(['api-key' => (string) config('services.brevo.api_key')])
                ->post(self::ENDPOINT, $payload);

            match (true) {
                $response->status() === 401 => throw new MailDeliveryException('MAIL_AUTHENTICATION_FAILED'),
                in_array($response->status(), [402, 403], true) => throw new MailDeliveryException('MAIL_PROVIDER_REJECTED'),
                $response->status() === 429 => throw new MailDeliveryException('MAIL_RATE_LIMITED'),
                ! $response->successful() || ! is_string($response->json('messageId')) || $response->json('messageId') === '' => throw new MailDeliveryException,
                default => null,
            };
        } catch (MailDeliveryException $failure) {
            throw $failure;
        } catch (Throwable) {
            throw new MailDeliveryException;
        }
    }

    /** @return array{email: string, name?: string} */
    private function address(Address $address): array
    {
        return $address->getName() === ''
            ? ['email' => $address->getAddress()]
            : ['email' => $address->getAddress(), 'name' => $address->getName()];
    }
}

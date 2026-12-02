<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Notifications\MailDeliveryException;
use App\Infrastructure\Notifications\BrevoApiTransport;
use Illuminate\Config\Repository;
use Illuminate\Container\Container;
use Illuminate\Http\Client\ConnectionException;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Facade;
use Illuminate\Support\Facades\Http;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;
use Symfony\Component\Mime\Email;

/** No database, real API key, or real network is used by this transport suite. */
final class BrevoApiTransportTest extends TestCase
{
    private Container $previousContainer;

    protected function setUp(): void
    {
        parent::setUp();
        $this->previousContainer = Container::getInstance();
        $app = new Container;
        Container::setInstance($app);
        Facade::clearResolvedInstances();
        Facade::setFacadeApplication($app);
        $app->instance('config', new Repository([
            'mail' => ['delivery_not_before' => '2026-10-21T00:00:00Z', 'from' => ['address' => 'sender@example.test'], 'mailers' => ['brevo' => ['transport' => 'brevo', 'timeout' => 10]]],
            'services' => ['brevo' => ['api_key' => 'synthetic-brevo-key']],
        ]));
        $app->instance(Factory::class, new Factory);
        Http::preventStrayRequests();
    }

    protected function tearDown(): void
    {
        Facade::clearResolvedInstances();
        Facade::setFacadeApplication($this->previousContainer);
        Container::setInstance($this->previousContainer);
        parent::tearDown();
    }

    public function test_sends_bodies_recipients_and_attachments_with_api_key_header(): void
    {
        Http::fake(['*api.brevo.com/*' => Http::response(['messageId' => '<accepted@brevo>'], 201)]);
        $transport = new BrevoApiTransport;
        $transport->send($this->email()->html('<p>Synthetic html</p>')->replyTo('support@example.test')->cc('copy@example.test'));
        Http::assertSentCount(1);
        Http::assertSent(fn (Request $request): bool => $request->url() === 'https://api.brevo.com/v3/smtp/email'
            && $request->hasHeader('api-key', 'synthetic-brevo-key')
            && $request['sender'] === ['email' => 'sender@example.test']
            && $request['to'] === [['email' => 'recipient@example.test', 'name' => 'Synthetic Recipient']]
            && $request['cc'] === [['email' => 'copy@example.test']]
            && ! isset($request['bcc'])
            && $request['replyTo'] === ['email' => 'support@example.test']
            && $request['subject'] === 'Synthetic message'
            && $request['textContent'] === 'Synthetic body'
            && $request['htmlContent'] === '<p>Synthetic html</p>'
            && $request['attachment'] === [['name' => 'notice.pdf', 'content' => base64_encode('%PDF synthetic')]]);
        self::assertSame('brevo', (string) $transport);
    }

    #[DataProvider('failures')]
    public function test_provider_failures_are_sanitized_and_never_retried(int $status, string $expected): void
    {
        Http::fake(['*' => Http::response(['code' => 'synthetic sensitive provider payload'], $status)]);
        try {
            (new BrevoApiTransport)->send($this->email());
            self::fail('Delivery must fail.');
        } catch (MailDeliveryException $error) {
            self::assertSame($expected, $error->errorCode);
            self::assertNull($error->getPrevious());
            self::assertStringNotContainsString('sensitive', $error->getMessage());
        }
        Http::assertSentCount(1);
    }

    public static function failures(): array
    {
        return [[400, 'MAIL_TRANSPORT_UNAVAILABLE'], [401, 'MAIL_AUTHENTICATION_FAILED'], [402, 'MAIL_PROVIDER_REJECTED'],
            [403, 'MAIL_PROVIDER_REJECTED'], [429, 'MAIL_RATE_LIMITED'], [503, 'MAIL_TRANSPORT_UNAVAILABLE']];
    }

    public function test_ambiguous_timeout_and_missing_message_id_fail_without_leaking(): void
    {
        $attempts = 0;
        Http::fake(['*' => function () use (&$attempts): never {
            $attempts++;
            throw new ConnectionException('synthetic sensitive request');
        }]);
        try {
            (new BrevoApiTransport)->send($this->email());
            self::fail('A timeout must fail.');
        } catch (MailDeliveryException $error) {
            self::assertSame('MAIL_TRANSPORT_UNAVAILABLE', $error->errorCode);
            self::assertNull($error->getPrevious());
        }
        self::assertSame(1, $attempts);
        Http::fake(['*' => Http::response([], 201)]);
        $this->expectException(MailDeliveryException::class);
        (new BrevoApiTransport)->send($this->email());
    }

    #[DataProvider('invalidSettings')]
    public function test_invalid_configuration_never_calls_brevo(string $key, mixed $value): void
    {
        config([$key => $value]);
        Http::fake();
        try {
            (new BrevoApiTransport)->send($this->email());
            self::fail('Invalid configuration must fail.');
        } catch (MailDeliveryException $error) {
            self::assertSame('MAIL_CONFIGURATION_INVALID', $error->errorCode);
            Http::assertNothingSent();
        }
    }

    public static function invalidSettings(): array
    {
        return [['services.brevo.api_key', ''], ['services.brevo.api_key', "bad\r\nvalue"], ['mail.from.address', 'invalid'],
            ['mail.mailers.brevo.timeout', 0], ['mail.mailers.brevo.transport', 'smtp'],
            ['mail.delivery_not_before', null], ['mail.delivery_not_before', 'invalid']];
    }

    public function test_sender_override_is_rejected_before_any_request(): void
    {
        Http::fake();
        try {
            (new BrevoApiTransport)->send($this->email()->from('other@example.test'));
            self::fail('Sender override must fail.');
        } catch (MailDeliveryException $error) {
            self::assertSame('MAIL_CONFIGURATION_INVALID', $error->errorCode);
        }
        Http::assertNothingSent();
    }

    private function email(): Email
    {
        return (new Email)->from('sender@example.test')->to('Synthetic Recipient <recipient@example.test>')->subject('Synthetic message')
            ->text('Synthetic body')->attach('%PDF synthetic', 'notice.pdf', 'application/pdf');
    }
}

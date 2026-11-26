<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Payments\PaymentProviderException;
use App\Infrastructure\Payments\ConfiguredXenditBalanceGateway;
use Illuminate\Config\Repository;
use Illuminate\Container\Container;
use Illuminate\Http\Client\Factory;
use Illuminate\Http\Client\Request;
use Illuminate\Support\Facades\Facade;
use Illuminate\Support\Facades\Http;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class XenditBalanceGatewayTest extends TestCase
{
    private Container $previousContainer;

    private mixed $previousFacadeApplication;

    protected function setUp(): void
    {
        parent::setUp();
        // This adapter only needs configuration and HTTP, so its unit tests never boot a database application.
        $this->previousContainer = Container::getInstance();
        $this->previousFacadeApplication = Facade::getFacadeApplication();
        $container = new Container;
        $container->instance('config', new Repository(['services' => ['xendit' => [
            'secret_key' => 'xnd_development_synthetic_fixture', 'mode' => 'TEST', 'base_url' => 'https://api.xendit.co',
        ]]]));
        Container::setInstance($container);
        Facade::setFacadeApplication($container);
        Http::swap(new Factory);
        Http::preventStrayRequests();
    }

    protected function tearDown(): void
    {
        Facade::clearResolvedInstance(Factory::class);
        Facade::setFacadeApplication($this->previousFacadeApplication);
        Container::setInstance($this->previousContainer);
        parent::tearDown();
    }

    public function test_balance_is_read_for_the_vendor_subaccount_in_php_without_mutating_or_retrying(): void
    {
        Http::fake(['api.xendit.co/balance*' => Http::response(['balance' => 1570.25])]);
        self::assertSame(157025, (new ConfiguredXenditBalanceGateway)->balance('vendor-test-account'));
        Http::assertSent(fn (Request $request): bool => $request->method() === 'GET'
            && $request->hasHeader('for-user-id', 'vendor-test-account')
            && $request['currency'] === 'PHP' && $request['account_type'] === 'CASH');
        Http::assertSentCount(1);
    }

    #[DataProvider('amounts')]
    public function test_platform_balance_uses_the_platform_credentials_without_a_subaccount(mixed $amount, ?int $expected): void
    {
        Http::fake(['api.xendit.co/balance*' => Http::response(['balance' => $amount])]);
        if ($expected === null) {
            $this->expectException(PaymentProviderException::class);
        }
        self::assertSame($expected, (new ConfiguredXenditBalanceGateway)->platformBalance());
        Http::assertSent(fn (Request $request): bool => $request->method() === 'GET'
            && ! $request->hasHeader('for-user-id')
            && $request['currency'] === 'PHP' && $request['account_type'] === 'CASH');
        Http::assertSentCount(1);
    }

    public function test_platform_failure_is_unknown_and_cannot_expose_provider_details(): void
    {
        Http::fake(['api.xendit.co/balance*' => Http::response(['message' => 'private provider detail'], 403)]);
        try {
            (new ConfiguredXenditBalanceGateway)->platformBalance();
            self::fail('An unavailable platform balance must not become zero.');
        } catch (PaymentProviderException $error) {
            self::assertSame('XENDIT_BALANCE_ACCESS_REQUIRED', $error->safeCode);
            self::assertStringNotContainsString('private', $error->getMessage());
        }
        Http::assertSentCount(1);
    }

    public function test_platform_balance_never_uses_live_credentials(): void
    {
        Http::fake();
        config()->set('services.xendit.mode', 'LIVE');
        try {
            (new ConfiguredXenditBalanceGateway)->platformBalance();
            self::fail('Live mode is excluded.');
        } catch (PaymentProviderException $error) {
            self::assertSame('XENDIT_BALANCE_NOT_CONFIGURED', $error->safeCode);
        }
        Http::assertNothingSent();
    }

    #[DataProvider('amounts')]
    public function test_zero_and_negative_provider_balances_are_preserved(mixed $amount, ?int $expected): void
    {
        Http::fake(['api.xendit.co/balance*' => Http::response(['balance' => $amount])]);
        if ($expected === null) {
            $this->expectException(PaymentProviderException::class);
        }
        self::assertSame($expected, (new ConfiguredXenditBalanceGateway)->balance('vendor-test-account'));
    }

    /** @return list<array{mixed, ?int}> */
    public static function amounts(): array
    {
        return [[0, 0], [-12.34, -1234], ['100.01', 10001], [null, null], ['invalid', null], [1.001, null], [true, null], [1e18, null]];
    }

    public function test_failure_is_not_a_zero_balance_and_does_not_retry(): void
    {
        Http::fake(['api.xendit.co/balance*' => Http::response(['message' => 'private provider detail'], 403)]);
        try {
            (new ConfiguredXenditBalanceGateway)->balance('vendor-test-account');
            self::fail('A failed read must not establish a balance.');
        } catch (PaymentProviderException $error) {
            self::assertSame('XENDIT_BALANCE_ACCESS_REQUIRED', $error->safeCode);
            self::assertSame(403, $error->httpStatus);
            self::assertStringNotContainsString('private', $error->getMessage());
        }
        Http::assertSentCount(1);
    }

    public function test_provider_outage_is_distinct_from_missing_balance_access(): void
    {
        Http::fake(['api.xendit.co/balance*' => Http::response([], 503)]);
        try {
            (new ConfiguredXenditBalanceGateway)->balance('vendor-test-account');
            self::fail('An unavailable provider must not establish a balance.');
        } catch (PaymentProviderException $error) {
            self::assertSame('XENDIT_BALANCE_UNAVAILABLE', $error->safeCode);
        }
        Http::assertSentCount(1);
    }

    public function test_live_keys_and_empty_accounts_never_reach_the_provider(): void
    {
        Http::fake();
        foreach (['', 'other/account'] as $account) {
            try {
                (new ConfiguredXenditBalanceGateway)->balance($account);
                self::fail('Invalid account must be rejected.');
            } catch (PaymentProviderException) {
                Http::assertNothingSent();
            }
        }
        config()->set('services.xendit.mode', 'LIVE');
        $this->expectException(PaymentProviderException::class);
        (new ConfiguredXenditBalanceGateway)->balance('vendor-test-account');
    }
}

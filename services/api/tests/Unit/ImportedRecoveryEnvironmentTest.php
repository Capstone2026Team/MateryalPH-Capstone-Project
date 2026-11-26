<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Infrastructure\Encryption\ImportedValueEncrypter;
use App\Providers\AppServiceProvider;
use Illuminate\Config\Repository;
use Illuminate\Container\Container;
use Illuminate\Encryption\Encrypter;
use Illuminate\Foundation\Application;
use PHPUnit\Framework\Attributes\DataProvider;
use PHPUnit\Framework\TestCase;

final class ImportedRecoveryEnvironmentTest extends TestCase
{
    #[DataProvider('environments')]
    public function test_recovery_is_explicitly_enabled_only_in_supported_environments(string $environment, bool $enabled, bool $expected): void
    {
        $previous = Container::getInstance();
        try {
            $app = new Application(dirname(__DIR__, 2));
            $app->instance('env', $environment);
            $app->instance('config', new Repository(['app' => ['imported_data_recovery_enabled' => $enabled, 'cipher' => 'AES-256-CBC']]));
            $original = new Encrypter(random_bytes(32), 'AES-256-CBC');
            $app->instance('encrypter', $original);
            (new AppServiceProvider($app))->register();
            $reader = $app->make('encrypter');
            self::assertSame($expected, $reader instanceof ImportedValueEncrypter);
            self::assertSame($original->getKey(), $reader->getKey(), 'Recovery must retain the destination environment key.');
            self::assertSame('synthetic local data', $reader->decryptString($original->encryptString('synthetic local data')));
        } finally {
            Container::setInstance($previous);
        }
    }

    public static function environments(): array
    {
        return [
            ['development', true, true], ['staging', true, true], ['testing', true, true],
            ['development', false, false], ['staging', false, false], ['production', true, false], ['production', false, false],
        ];
    }
}

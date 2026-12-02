<?php

declare(strict_types=1);

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Laravel\Passport\Client;
use Laravel\Passport\ClientRepository;
use Laravel\Passport\Passport;

final class FirstPartyPassportClientSeeder extends Seeder
{
    public function run(ClientRepository $clients): void
    {
        // Match Passport's provider fallback. Revoked clients from a restore cannot issue sessions.
        $activeClients = Passport::client()->newQuery()->where('revoked', false)->get(['grant_types', 'provider']);
        $usable = $activeClients->contains(
            static fn (Client $client): bool => ($client->provider ?? config('auth.guards.api.provider')) === 'users'
                && $client->hasGrantType('personal_access'),
        );

        if (! $usable) {
            $clients->createPersonalAccessGrantClient('MateryalPH first-party clients', 'users');
        }
    }
}

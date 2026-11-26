# Vendor Xendit Wallet and local VPS recovery — 23 November 2026

Later Owner follow-up: the standalone collections row and gross monthly presentation below are superseded by [monthly net earnings and the wider panel layout](xendit-monthly-net-2026-11-23.md). The recovery evidence remains historical validation of that earlier change.

The Vendor wallet uses the existing Store Setup Xendit TEST sub-account. Its current provider balance, recorded MateryalPH online collections and monthly gross principal are separate measures. No account, payment, refund or earnings value is fabricated to make those figures equal.

## Implemented behavior

- Shared Xendit logo, store-to-provider connection graphic and responsive wallet/Store Setup layouts, using semantic Light/Dark tokens.
- Balance refresh beside the balance; connection management beside the masked saved account.
- Provider access denial explains missing balance access while retaining the connected status. Unknown balances stay unknown; retry and monthly activity remain available.
- Twelve monthly cards, including zero-payment months, and a calendar-year selector. Monthly earnings use original payment dates in Asia/Manila and gross principal before deductions.
- A separate all-time **MateryalPH online collections** figure uses Finance overview's existing principal-after-completed-refunds definition. No refund breakdown is added to the wallet.
- Owner-only `/api/v1/vendor/finance/xendit-wallet` returns safe `balance_error_code` and `recorded_online_collections_centavos` fields. OpenAPI and generated TypeScript/Dart clients are updated. The client cannot choose the provider account.

Primary implementation: `packages/web-ui/src/xendit-wallet.tsx`, `xendit-brand.tsx`, `xendit-brand.css`, `xendit-connection.tsx`, `finance-overview.css`; `apps/vendor-web/src/pages/FinancePages.tsx`; `services/api/app/Domain/Finance/VendorXenditWallet.php`; `services/api/app/Infrastructure/Payments/ConfiguredXenditBalanceGateway.php`.

Development recovery adds explicit opt-in support in `AppServiceProvider`, `TaxpayerIdentityHash` and `config/filesystems.php`, with safe defaults in `.env.example`. No new migration is introduced for this work. Existing current migrations were applied only to the separate recovered database before selection.

## Local recovery evidence

The VPS is suspended. Hostinger lists November 19 and November 12 backups, but the available connector provides no backup-download operation. The latest accessible encrypted off-site snapshot is **12 November 2026, 00:34:26 UTC**. It was restored and checksum-verified in a protected local recovery directory.

- Original localhost had six paid online payments and two completed refunds for the affected TEST account, yielding **₱1,570.25** in net online collections.
- The recovered snapshot has twelve paid online payments and three completed refunds, yielding **₱66,709.00** in net online collections. Gross recorded principal is **₱70,011.25**.
- The live, account-scoped Xendit read returned **₱70,738.82**. Its transaction ledger has sixteen successful payments and three refunds; four payment references are absent from the available snapshot. Their corresponding MateryalPH records remain unrecovered/unverified and are excluded from recorded earnings.
- Before additive migrations, restored table counts matched the manifest. All **256 encrypted values** are readable using the retained development key and append-only recovery entries; original ciphertext and existing recovery entries remain unchanged.
- All **350 private file records** were restored to a separate local MinIO bucket and verified again through the selected application's configured disks. Existing cloud/local objects were not overwritten.
- The selected database is `materyalph_restore_20261123091705`. The previous database, `materyalph_dev_phase3_20260917`, remains intact. A protected rollback dump and original API environment file are retained in the ignored recovery directory. Records unique to the previous local database remain there; this is a snapshot cutover, not a bidirectional merge.
- The development application key and local TEST provider credentials were retained. No staging key is installed in the development runtime. The recovered runtime has a separate Redis/Horizon namespace and fresh mail/outbox delivery boundaries to prevent historical replay.
- Read-only application verification returned `AVAILABLE`, twelve months, the provider balance above and recorded collections equal to Finance overview. Unauthorized access was denied. API health and local supporting services passed their checks.
- All twelve recovered paid sessions were retrieved directly from Xendit with the saved account scope. Account, payment reference, PHP currency, amount and completed status matched for every session; **zero mismatches**.

The inaccessible VPS was not restarted, renewed, restored, deployed to or otherwise changed. Exact recovery beyond the selected snapshot remains limited by available backups and verified order/payment evidence.

## Validation

- Vendor Finance and Xendit connection components: **57 passed** across two files.
- Balance adapter and recovery-environment unit tests: **19 passed, 41 assertions**.
- Browser checks: **8 passed**, covering available/access-denied states at 320, 1440 and 1920 px, plus Dark mode. Screenshots visually reviewed; no horizontal overflow.
- Vendor and Admin lint, typecheck and production builds: passed. Existing bundle-size recommendations remain.
- Focused PHP Pint and PHPStan: passed.
- OpenAPI validation and wallet contract checks: passed; nine existing unused-model recommendations remain. Generated TS clients built; Dart serializers rebuilt; wallet model/API analysis passed.
- Compose configuration, API health, scoped diff whitespace check and source secret scan: passed. Gitleaks scanned approximately 1.86 MB of selected authored source with no leaks. The staged scan was empty and is not a full repository scan.
- Isolated API database guard and all negative isolation checks: passed. Explicit wallet feature execution encountered **2 setup errors, 0 assertions**, because existing migration `2026_10_18_000000_void_refunded_collections_from_threshold.php:21` resolves the deleted `RemittanceAssessmentService`. No applied migration was changed or guard bypassed. The separate test containers were stopped afterward.

Focused feature rerun after that independent baseline dependency is repaired:

```powershell
./scripts/run-tests-isolated.ps1 -GuardOnly -KeepRunning -SkipComposer -SkipBuild
docker compose --env-file services/api/.env.testing -f compose.test.yaml -p materyalph_phase1_test exec -T api-test php vendor/bin/phpunit tests/Feature/Api/PhaseElevenFinanceFlowsTest.php --filter test_wallet
docker compose --env-file services/api/.env.testing -f compose.test.yaml -p materyalph_phase1_test exec -T api-test php vendor/bin/phpunit tests/Feature/Api/ImportedEncryptionRecoveryTest.php
```

Full API/portal/Flutter suites, device acceptance and live-money processing are not established by these focused checks.

## Operator notes

Local services are running with the recovered snapshot. Sign in again if a former browser session is rejected; no new provider key or manual account reconnection is required. Continue using the local development startup commands.

Rollback requires stopping local HTTP/workers, restoring the protected `local-before.env` to `services/api/.env`, clearing the configuration cache and restarting the same local services. The previous database and its objects remain available; do not delete either dataset or the protected recovery files during cleanup.

Suggested commit: `fix(finance): clarify Xendit balances and support local VPS recovery`.

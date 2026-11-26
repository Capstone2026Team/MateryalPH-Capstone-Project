<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Authorization\AccountAccess;
use App\Domain\Finance\VendorFinanceService;
use App\Domain\Notifications\NotificationPolicy;
use App\Domain\Reporting\DocumentExportService;
use App\Domain\Vendors\OnboardingRequirementResolver;
use App\Domain\Vendors\VendorOnboardingService;
use App\Http\Requests\Vendor\VendorVerificationDraftRequest;
use App\Models\User;
use Illuminate\Contracts\Console\Kernel;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Testing\TestCase;

final class WithholdingRetirementTest extends TestCase
{
    public function createApplication(): Application
    {
        $app = require __DIR__.'/../../bootstrap/app.php';
        $app->make(Kernel::class)->bootstrap();

        return $app;
    }

    public function test_retired_endpoints_cannot_be_reached_by_any_role(): void
    {
        $paths = collect(app('router')->getRoutes()->getRoutes())->map(static fn ($route): string => $route->uri());
        foreach ($paths as $path) {
            self::assertDoesNotMatchRegularExpression('#^api/v1/(?:admin/finance/(?:withholding|remittances|tax-|evidence)|admin/reports/tax|vendor/finance/threshold-payments)#', $path);
        }
        self::assertContains('api/v1/vendor/finance/earnings', $paths);
        self::assertContains('api/v1/admin/finance/kpis', $paths);
        self::assertContains('api/v1/admin/finance/fee-credits', $paths);
    }

    public function test_sworn_declarations_never_return_as_requirements_or_validated_registration_inputs(): void
    {
        foreach (VendorOnboardingService::BUSINESS_TYPES as $type) {
            foreach ([true, false, null] as $legacyClaim) {
                $requirements = app(OnboardingRequirementResolver::class)->resolve(['business_type' => $type, 'declaration_claim' => $legacyClaim]);
                self::assertArrayNotHasKey('tax_relief_evidence', $requirements);
                self::assertArrayHasKey('bir_cor', $requirements);
                self::assertArrayHasKey('tax_profile', $requirements);
            }
        }
        self::assertArrayNotHasKey('tax_relief_evidence', VendorOnboardingService::DOCUMENTS);
        $rules = (new VendorVerificationDraftRequest)->rules();
        foreach (['tax_relief_claimed', 'declaration_year', 'withholding_scenario'] as $field) {
            self::assertArrayNotHasKey('tax_profile.'.$field, $rules);
        }
    }

    public function test_current_finance_does_not_offer_tax_exports_tabs_or_permissions(): void
    {
        self::assertNotContains('TAX_PACKAGE', DocumentExportService::TYPES);
        self::assertSame(['PAYMENTS', 'PHYSICAL', 'STATEMENTS', 'REFUNDS'], VendorFinanceService::TABS);
        self::assertContains('finance.review_tax', AccountAccess::RETIRED_PERMISSIONS);
        self::assertContains('finance.approve_remittance_reconciliation', AccountAccess::RETIRED_PERMISSIONS);
        self::assertNotContains('simulated_cwt_centavos', VendorFinanceService::TREND_FIGURES);
    }

    public function test_legacy_tax_notices_cannot_be_delivered_or_opened(): void
    {
        $user = new User;
        $user->id = 7;
        $user->account_status = 'ACTIVE';
        foreach (['WITHHOLDING_ACCUMULATOR', 'TAX_REPORT_PACKAGE', 'REMITTANCE_ASSESSMENT', 'TAX_ADJUSTMENT', 'TAX_EVIDENCE'] as $type) {
            self::assertFalse((new NotificationPolicy)->allows($user, (object) ['user_id' => 7, 'resource_type' => $type]));
        }
    }
}

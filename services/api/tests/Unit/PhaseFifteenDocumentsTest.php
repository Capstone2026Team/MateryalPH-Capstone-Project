<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Notifications\NotificationPolicy;
use App\Domain\Reporting\DocumentRenderer;
use PHPUnit\Framework\TestCase;

final class PhaseFifteenDocumentsTest extends TestCase
{
    public function test_csv_formula_neutralization_and_required_notice_classes(): void
    {
        foreach (['=HYPERLINK("x")', '  +1', "\t@SUM(1)", '-1', "\r=1"] as $value) {
            self::assertStringStartsWith("'", DocumentRenderer::cell($value));
        }
        self::assertSame('Plain material', DocumentRenderer::cell('Plain material'));
        foreach (['SECURITY', 'LEGAL', 'SUSPENSION', 'PAYMENT', 'REFUND', 'DISPUTES', 'FINANCE_MANDATORY', 'FUTURE_REQUIRED_CLASS'] as $category) {
            self::assertTrue(NotificationPolicy::mandatory($category));
        }
        self::assertFalse(NotificationPolicy::mandatory('MARKETING'));
    }
}

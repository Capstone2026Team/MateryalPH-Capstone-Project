<?php

declare(strict_types=1);

namespace App\Domain\Vendors;

use Normalizer;

final class VerificationScanFields
{
    /** @param array<string, string> $values */
    public static function complete(string $kind, array $values): bool
    {
        $required = match ($kind) {
            'identity_evidence' => ['id_number', 'surname', 'first_name'],
            'representative_identity' => ['id_number', 'surname', 'first_name', 'full_name'],
            'bir_cor' => ['tin'],
            'business_registration' => ['registered_name', 'document_number'],
            'lgu_permit' => ['document_number'],
            default => [],
        };

        foreach ($required as $field) {
            if (trim($values[$field] ?? '') === '') {
                return false;
            }
        }

        return $required !== [];
    }

    public static function matches(string $field, string $read, string $entered): bool
    {
        $normalized = self::normalize($field, $entered);

        return $normalized !== '' && self::normalize($field, $read) === $normalized;
    }

    private static function normalize(string $field, string $value): string
    {
        $value = Normalizer::normalize($value, Normalizer::FORM_D) ?: $value;
        $value = preg_replace('/\p{M}+/u', '', $value) ?? '';
        $value = mb_strtoupper(str_replace(['‘', '’'], "'", $value));
        $number = in_array($field, ['id_number', 'tin', 'bir_cor_reference'], true);

        return trim(preg_replace($number ? '/[\p{Z}\s-]+/u' : '/[\p{Z}\s]+/u', $number ? '' : ' ', $value) ?? '');
    }
}

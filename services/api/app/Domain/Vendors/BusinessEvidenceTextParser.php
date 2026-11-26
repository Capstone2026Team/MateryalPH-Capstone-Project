<?php

declare(strict_types=1);

namespace App\Domain\Vendors;

use DateTimeImmutable;
use DateTimeZone;

final class BusinessEvidenceTextParser
{
    public const REQUIREMENTS = ['bir_cor', 'business_registration', 'lgu_permit'];

    /** @return array<string, string> */
    public function parse(string $text, string $requirement): array
    {
        $text = mb_substr(str_replace(["\r\n", "\r", '’'], ["\n", "\n", "'"], $text), 0, 65536);

        return match ($requirement) {
            'bir_cor' => $this->tax($text),
            'business_registration' => array_filter([
                'registered_name' => $this->name($text, 'REGISTERED\s+(?:BUSINESS\s+)?NAME|BUSINESS\s+NAME|COMPANY\s+NAME|COOPERATIVE\s+NAME|NAME\s+OF\s+(?:THE\s+)?COOPERATIVE')
                    ?? $this->certificateName($text),
                'registration_date' => $this->registrationDate($text),
            ]),
            'lgu_permit' => array_filter([
                'trade_name' => $this->name($text, 'BUSINESS\s*/\s*TRADE\s+NAME|BUSINESS\s+NAME|TRADE\s+NAME', 100),
            ]),
            default => [],
        };
    }

    /** @return array<string, string> */
    private function tax(string $text): array
    {
        $tin = null;
        $tinLabel = '(?:TAXPAYER\s+IDENTIFICATION\s+(?:NUMBER|NO\.?)|TIN)(?:\h*(?:&|/|AND)\h*BRANCH\h+CODE)?';
        $tinNumber = '([0-9]{3}[- ]?[0-9]{3}[- ]?[0-9]{3})(?:[- ]?([0-9]{3,5}))?(?![0-9-])';
        if (preg_match('~^\h*'.$tinLabel.'\h*:?\h*(?:[^\n]*\bNAME OF TAXPAYER[^\n]*)?(?:\n\h*)?'.$tinNumber.'~mi', $text, $match)) {
            $branch = $match[2] ?? $this->label($text, 'BRANCH\s+CODE', '[0-9]{3,5}');
            if ($branch !== null) {
                $tin = implode('-', str_split(str_replace([' ', '-'], '', $match[1]), 3)).'-'.$branch;
            }
        }
        $vat = $this->label($text, '(?:DECLARED\s+)?VAT\s+(?:REGISTRATION\s+)?(?:STATUS|CATEGORY)|REGISTRATION\s+STATUS', '(?:NON[- ]VAT|VAT)(?:\h+REGISTERED)?');
        $vatCategory = $vat !== null
            ? (str_starts_with(strtoupper($vat), 'NON') ? 'NON_VAT' : 'VAT')
            : (preg_match('/^\h*(?:VALUE[- ]ADDED TAX|VAT)(?:\h*\(VAT\))?(?:\h+(?:2550[MQ]\b|MONTHLY\b|QUARTERLY\b)[^\n]*|\h{2,}[^\n]*|\h*)$/mi', $text) ? 'VAT' : null);

        return array_filter([
            'tin' => $tin,
            'vat_category' => $vatCategory,
            'bir_cor_reference' => $this->label($text, '(?:BIR\h+)?(?:COR|CERTIFICATE(?:\h+OF\h+REGISTRATION)?|REGISTRATION)\h+(?:NUMBER|NO\.?|REFERENCE(?:\h+NO\.?)?)|OCN', '(?=[A-Z0-9/-]*[0-9])[A-Z0-9][A-Z0-9/-]{2,159}'),
            'trade_name' => $this->name($text, 'TRADE\s+NAME(?:\h+1)?', 100),
        ]);
    }

    private function label(string $text, string $label, string $value): ?string
    {
        if (preg_match('~^\h*(?:'.$label.')\h*[:#]?\h*(?:\n\h*)?('.$value.')\h*$~miu', $text, $match)) {
            return trim($match[1]);
        }

        return null;
    }

    private function name(string $text, string $label, int $maxLength = 200): ?string
    {
        if (preg_match('~^\h*(?:'.$label.')\h*:?\h*(?:\n\h*)?([\p{L}\p{N}][\p{L}\p{N} .,&()\'/-]{1,'.($maxLength - 1).'}?)(?:\h{2,}[^\n]*)?\h*$~miu', $text, $match)) {
            $value = trim($match[1]);
            if (! preg_match('/^(?:NUMBER|NO\.|CATEGORY|REGISTRATION\s+DATE)\b/i', $value)) {
                return $value;
            }
        }

        return null;
    }

    private function certificateName(string $text): ?string
    {
        // DTI certificates put the registered business name on its own line after the certification heading.
        if (preg_match('~^\h*THIS IS TO CERTIFY THAT\h*:?\h*\n\s*([\p{L}\p{N}][\p{L}\p{N} .,&()\'/-]{1,199})\h*\n\s*(?:IS\s+(?:DULY\s+)?REGISTERED|IS\s+A\s+REGISTERED|HAS\s+(?:BEEN\s+)?REGISTERED|AS A BUSINESS NAME)~miu', $text, $match)) {
            return trim($match[1]);
        }

        return null;
    }

    private function registrationDate(string $text): ?string
    {
        $month = '(?:Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|Jun(?:e)?|Jul(?:y)?|Aug(?:ust)?|Sep(?:tember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)';
        $datePattern = '\d{4}-\d{2}-\d{2}|'.$month.'\h+\d{1,2},?\h+\d{4}|\d{1,2}\h+'.$month.'\h+\d{4}';
        $date = $this->label($text, 'DATE\s+(?:OF\s+)?(?:REGISTRATION|INCORPORATION|ISSUANCE|ISSUE)|REGISTRATION\s+DATE|INCORPORATION\s+DATE|REGISTERED\s+ON', $datePattern);
        if ($date === null && preg_match('/\bREGISTERED\h+IN\h+THIS\h+OFFICE\h+ON\h+('.$datePattern.')\b/i', $text, $parts)) {
            $date = $parts[1];
        }
        if ($date === null && preg_match('/\b(?:GIVEN|ISSUED|SIGNED|THIS)\b[^\n]{0,120}\b(\d{1,2})(?:ST|ND|RD|TH)\h+DAY\h+OF\h+('.$month.')\h*,?\h*(\d{4})/i', $text, $parts)) {
            $date = "$parts[1] $parts[2] $parts[3]";
        }
        if ($date === null) {
            return null;
        }
        $zone = new DateTimeZone('Asia/Manila');
        $parsed = date_parse($date);
        if ($parsed['warning_count'] || $parsed['error_count'] || $parsed['year'] === false || $parsed['month'] === false || $parsed['day'] === false) {
            return null;
        }
        $value = new DateTimeImmutable($date, $zone);

        return $value <= new DateTimeImmutable('today', $zone) ? $value->format('Y-m-d') : null;
    }
}

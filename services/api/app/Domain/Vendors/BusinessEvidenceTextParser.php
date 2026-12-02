<?php

declare(strict_types=1);

namespace App\Domain\Vendors;

final class BusinessEvidenceTextParser
{
    public const REQUIREMENTS = ['bir_cor', 'business_registration', 'lgu_permit'];

    /** @param array<string, string> $fields */
    public function readable(string $text, string $requirement, array $fields): bool
    {
        $context = match ($requirement) {
            'bir_cor' => '/\b(?:CERTIFICATE\h+OF\h+REGISTRATION|FORM\h*2303|OCN)\b/i',
            'business_registration' => '/\b(?:CERTIFICATE|REGISTERED|REGISTRATION|INCORPORATED|SEC|CDA|DTI|BUSINESS\h+NAME\h+(?:NO|NUMBER))\b/i',
            'lgu_permit' => '/\b(?:BUSINESS|MAYOR.?S|MUNICIPAL|CITY)\h+PERMIT\b/i',
            default => null,
        };

        if ($context === null || preg_match($context, $text) !== 1 || ! VerificationScanFields::complete($requirement, $fields)) {
            return false;
        }

        // Some Form 2303 layouts omit VAT classification. A printed status must still be legible.
        return $requirement !== 'bir_cor' || isset($fields['vat_category'])
            || ! preg_match('/^\h*(?:(?:DECLARED\h+)?VAT\h+(?:REGISTRATION\h+)?(?:STATUS|CATEGORY)|REGISTRATION\h+STATUS)\b/im', $text);
    }

    /** @return array<string, string> */
    public function parse(string $text, string $requirement): array
    {
        $text = mb_substr(str_replace(["\r\n", "\r", '’'], ["\n", "\n", "'"], $text), 0, 65536);

        return match ($requirement) {
            'bir_cor' => $this->tax($text),
            'business_registration' => array_filter([
                'registered_name' => $this->name($text, 'REGISTERED\s+(?:BUSINESS\s+)?NAME|BUSINESS\s+NAME|COMPANY\s+NAME|COOPERATIVE\s+NAME|NAME\s+OF\s+(?:THE\s+)?COOPERATIVE')
                    ?? $this->certificateName($text),
                'document_number' => $this->registrationNumber($text),
            ]) + VerificationDocumentDates::read($text),
            'lgu_permit' => array_filter([
                'document_number' => $this->documentNumber($text, 'PERMIT\h+(?:NUMBER|NO\.?|ID)'),
            ]) + VerificationDocumentDates::read($text),
            default => [],
        };
    }

    private function registrationNumber(string $text): ?string
    {
        $number = $this->documentNumber($text, '(?:BUSINESS\h+NAME|B\.?\h*N\.?|(?:SEC\h+)?(?:COMPANY\h+)?REG(?:ISTRATION)?\.?|CDA\h+REGISTRATION)\h+(?:NUMBER|NO\.?)');
        if ($number !== null) {
            return $number;
        }
        // Older DTI business-name certificates label their registration identifier as Certificate No.
        $dti = preg_match('/\b(?:DTI|DEPARTMENT\h+OF\h+TRADE\h+AND\h+INDUSTRY)\b/i', $text) === 1;
        $businessNameCertificate = preg_match('/\b(?:BUSINESS\h+NAME\h+REGISTRATION|IS\h+A\h+BUSINESS\h+NAME\h+REGISTERED)\b/i', $text) === 1;

        return $dti && $businessNameCertificate ? $this->documentNumber($text, 'CERTIFICATE\h+(?:NUMBER|NO\.?)') : null;
    }

    private function documentNumber(string $text, string $label): ?string
    {
        if (preg_match('~\b(?:'.$label.')\h*[.:#]?\h*(?:\n\h*)?((?=[A-Z0-9/-]*[0-9])[A-Z0-9][A-Z0-9/-]{2,63})(?![A-Z0-9/-])~iu', $text, $match)) {
            return strtoupper($match[1]);
        }

        return null;
    }

    /** @return array<string, string> */
    private function tax(string $text): array
    {
        $tin = null;
        $tinLabel = '(?:TAXPAYER\h+IDENTIFICATION\h+(?:NUMBER|NO\.?)|T\.?\h*I\.?\h*N\.?)(?:\h*(?:&|/|AND)\h*BRANCH\h+CODE)?';
        $tinNumber = '([0-9]{3}[- ]?[0-9]{3}[- ]?[0-9]{3})(?:[- ]?([0-9]{3,5}))?(?![0-9-])';
        if (preg_match('~^\h*'.$tinLabel.'\h*:?\h*(?:[^\n]*\bNAME OF TAXPAYER[^\n]*)?(?:\n\h*)*'.$tinNumber.'~mi', $text, $match)) {
            $branch = $match[2] ?? $this->label($text, 'BRANCH\s+CODE', '[0-9]{3,5}');
            if ($branch !== null) {
                $tin = implode('-', str_split(str_replace([' ', '-'], '', $match[1]), 3)).'-'.$branch;
            }
        }
        $vat = $this->label($text, '(?:DECLARED\s+)?VAT\s+(?:REGISTRATION\s+)?(?:STATUS|CATEGORY)|REGISTRATION\s+STATUS', '(?:NON[- ]VAT|VAT)(?:\h+REGISTERED)?');

        return array_filter([
            'tin' => $tin,
            'vat_category' => $this->vatCategory($text, $vat),
            'bir_cor_reference' => $this->label($text, '(?:BIR\h+)?(?:COR|CERTIFICATE(?:\h+OF\h+REGISTRATION)?|REGISTRATION)\h+(?:NUMBER|NO\.?|REFERENCE(?:\h+NO\.?)?)', '(?=[A-Z0-9/-]*[0-9])[A-Z0-9][A-Z0-9/-]{2,159}')
                ?? $this->documentNumber($text, 'OCN(?=\h*[:#])')
                ?? $this->label($text, 'OCN', '(?=[A-Z0-9/-]*[0-9])[A-Z0-9][A-Z0-9/-]{2,159}'),
            'trade_name' => $this->name($text, 'TRADE\s+NAME(?:\h+1)?', 100),
        ]);
    }

    private function vatCategory(string $text, ?string $printedStatus): ?string
    {
        if ($printedStatus !== null) {
            return str_starts_with(strtoupper($printedStatus), 'NON') ? 'NON_VAT' : 'VAT';
        }
        $vat = preg_match('/^\h*(?:VALUE[- ]ADDED TAX|VAT)(?:\h*\(VAT\))?(?:\h+(?:2550[MQ]\b|MONTHLY\b|QUARTERLY\b)[^\n]*|\h{2,}[^\n]*|\h*)$/mi', $text) === 1;
        // This percentage-tax classification explicitly identifies taxpayers under Section 116.
        $nonVat = preg_match('/^\h*PERCENTAGE\h+TAX\b[^\n]*(?:\bSEC(?:TION)?\.?\h*116\b|\bPT\h*010\b)/mi', $text) === 1;

        return $vat === $nonVat ? null : ($vat ? 'VAT' : 'NON_VAT');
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
            if (! preg_match('/^(?:NUMBER\b|NO(?:\.|\b)|CATEGORY\b|REGISTRATION(?:\h*$|\h+(?:DATE|CERTIFICATE|NUMBER|NO)\b))/i', $value)) {
                return $value;
            }
        }

        return null;
    }

    private function certificateName(string $text): ?string
    {
        // The DTI layout places the name before the address, and decorative lettering can merge the certification words.
        if (preg_match('~^\h*THIS\h+(?:IS\h+TO\h+CERTIFY|[A-Z0-9]{7,13})\h+THAT\h*:?\h*\n\s*[.,:;|?!_=\h-]*([\p{L}\p{N}][\p{L}\p{N} .,&()\'/-]{1,199})\h*\n(?:[^\n]*\n){0,3}\h*IS\h+A\h+BUSINESS\h+NAME\h+REGISTERED\b~miu', $text, $match)) {
            return trim($match[1]);
        }
        if (preg_match('~^\h*THIS\h+IS\h+TO\h+CERTIFY\h+THAT\h*:?\s+([\p{L}\p{N}][\p{L}\p{N} .,&()\'/-]{1,199}?)\s+(?:IS\s+(?:DULY\s+)?(?:REGISTERED|INCORPORATED)|IS\s+A\s+REGISTERED|HAS\s+(?:BEEN\s+)?REGISTERED|AS A BUSINESS NAME)~miu', $text, $match)) {
            return trim($match[1]);
        }
        if (preg_match('~^\h*([\p{L}\p{N}][\p{L}\p{N} .,&()\'/-]{1,199})\h*\n\s*AS A BUSINESS NAME[^\n]*\bREGISTERED\b~miu', $text, $match)) {
            return trim($match[1]);
        }

        return null;
    }
}

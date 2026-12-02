<?php

declare(strict_types=1);

namespace App\Domain\Vendors;

/** Reads labelled fields only; never guesses a person's name from unrelated text. */
final class IdentityTextParser
{
    public const ID_TYPES = ['NATIONAL_ID', 'DRIVERS_LICENSE', 'PASSPORT', 'UMID'];

    /** @return array<string, string> */
    public function parse(string $text, string $idType): array
    {
        if (! in_array($idType, self::ID_TYPES, true)) {
            return [];
        }
        $text = mb_substr(str_replace(["\r", '’', '–', '—'], ['', "'", '-', '-'], $text), 0, 65536);
        $fields = [];
        $labels = [
            'surname' => '(?:APEL[LY]IDO\h*[/|]\h*)?(?:LAST\h*NAME|SURNAME|FAMILY\h*NAME|APEL[LY]IDO)(?:\h*[/|]\h*(?:LAST\h*NAME|SURNAME|APEL[LY]IDO))?',
            'first_name' => '(?:MGA\h+PANGALAN\h*[/|]\h*)?(?:GIVEN\h*NAMES?|FIRST\h*NAME|MGA\h+PANGALAN)(?:\h*[/|]\h*MGA\h+PANGALAN)?',
            'middle_name' => '(?:GITNANG\h+(?:APELYIDO|PANGALAN)\h*[/|]\h*)?(?:MIDDLE\h*NAME|GITNANG\h+(?:APELYIDO|PANGALAN))(?:\h*[/|]\h*GITNANG\h+(?:APELYIDO|PANGALAN))?',
            'suffix' => 'SUFFIX',
        ];
        foreach ($labels as $key => $label) {
            preg_match_all('~^\h*[|:]*\h*(?:'.$label.')\b\h*[:.]?\h*(?:\n\h*)?([^\n]+)~miu', $text, $matches, PREG_SET_ORDER);
            foreach ($matches as $match) {
                $value = trim((preg_split('/\h{2,}|\h*\|\h*/', trim($match[1])) ?: [])[0] ?? '');
                if (mb_strlen($value) <= ($key === 'suffix' ? 10 : 100)
                    && preg_match("/^[\p{L} .'-]{2,}$/u", $value)
                    && ! preg_match('/\b(?:NAMES?|APELYIDO|PANGALAN|NATIONALITY|BIRTH|ADDRESS|SEX|PASSPORT|LICENSE|EXPIRY|SIGNATURE)\b/iu', $value)) {
                    $fields[$key] = $value;
                    break;
                }
            }
        }
        $fields = array_replace($fields, $this->columnNames($text, $labels));
        // The licence prints all three names together under a single heading.
        if ($idType === 'DRIVERS_LICENSE') {
            $fields = array_replace($fields, $this->licenceNames($text));
        }
        $numberLabel = match ($idType) {
            'NATIONAL_ID' => '(?:PHILSYS\h+CARD\h+NUMBER|PCN|CARD\h*(?:NUMBER|NO\.?))',
            'DRIVERS_LICENSE' => '(?:LICENSE|LICENCE)\s*(?:NUMBER|NO\.?)',
            'PASSPORT' => 'PASSPORT\h*(?:NUMBER|NO\.?)',
            'UMID' => '(?:C\.?\h*R\.?\h*N\.?|COMMON\s+REFERENCE\s+(?:NUMBER|NO\.?)|UMID\h*(?:NUMBER|NO\.?))',
        };
        $numberPattern = match ($idType) {
            'NATIONAL_ID' => '[0-9]{4}[- ]?[0-9]{4}[- ]?[0-9]{4}[- ]?[0-9]{4}',
            'DRIVERS_LICENSE' => '[A-Z][0-9]{2}(?:\h*-\h*|\h*)[0-9]{2}(?:\h*-\h*|\h*)[0-9]{6}',
            'PASSPORT' => '[A-Z]{1,2}[0-9]{6,8}[A-Z]?',
            'UMID' => '[0-9]{4}[\h-]*[0-9]{7}[\h-]*[0-9]',
        };
        if (preg_match('/\b'.$numberLabel.'\h*[.:#-]?\h*(?:\n\h*)?('.$numberPattern.')(?![A-Z0-9-])/mi', $text, $match)) {
            $fields['id_number'] = strtoupper($match[1]);
        }
        // Some cards print the number without a label or in a separate column.
        if (! isset($fields['id_number'])) {
            $pattern = match ($idType) {
                'NATIONAL_ID' => '/^\h*([0-9]{4}[- ][0-9]{4}[- ][0-9]{4}[- ][0-9]{4})\h*$/m',
                'DRIVERS_LICENSE' => '/\b([A-Z][0-9]{2}\h*-\h*[0-9]{2}\h*-\h*[0-9]{6})(?![A-Z0-9-])/i',
                'UMID' => '/^\h*([0-9]{4}-[0-9]{7}-[0-9])\h*$/m',
                default => null,
            };
            if ($pattern !== null && preg_match($pattern, $text, $match)) {
                $fields['id_number'] = strtoupper($match[1]);
            }
        }
        if ($idType === 'DRIVERS_LICENSE' && isset($fields['id_number'])) {
            $number = preg_replace('/[\h-]+/', '', $fields['id_number']) ?? '';
            $fields['id_number'] = substr($number, 0, 3).'-'.substr($number, 3, 2).'-'.substr($number, 5);
        }
        if ($idType === 'UMID' && ! isset($fields['id_number']) && preg_match('/\b'.$numberLabel.'\h*[.:#-]?\h*(?:\n\h*)?([0-9][0-9\h-]{10,30}[0-9])\h*$/mi', $text, $match)) {
            $digits = preg_replace('/[^0-9]/', '', $match[1]) ?? '';
            if (strlen($digits) === 12) {
                $fields['id_number'] = substr($digits, 0, 4).'-'.substr($digits, 4, 7).'-'.$digits[11];
            }
        }
        if ($idType === 'PASSPORT') {
            $mrz = $this->passportMrz($text);
            if ($mrz !== []) {
                foreach (['id_number', 'surname'] as $field) {
                    if (isset($fields[$field], $mrz[$field]) && ! VerificationScanFields::matches($field, $mrz[$field], $fields[$field])) {
                        return [];
                    }
                }
                if (isset($fields['first_name'], $mrz['first_name']) && ! $this->passportGivenNamesAgree($fields, $mrz['first_name'])) {
                    return [];
                }
                $fields += $mrz;
            }
        }
        if (! isset($fields['full_name']) && isset($fields['surname'], $fields['first_name'])) {
            $fullName = implode(' ', array_filter([$fields['first_name'], $fields['middle_name'] ?? '', $fields['surname'], $fields['suffix'] ?? '']));
            if (mb_strlen($fullName) <= 180) {
                $fields['full_name'] = $fullName;
            }
        }

        return $fields + VerificationDocumentDates::read($text);
    }

    /** @return array<string, string> */
    private function licenceNames(string $text): array
    {
        $combinedHeading = preg_match('~\bLAST\h*NAME\h*[,/.|]?\h*FIRST\h*NAME\b[^\n]{0,40}\n\h*([^\n]+)~iu', $text, $match);
        if ($combinedHeading !== 1
            && ! preg_match('~\bLAST\h*NAME\b[^\n]{1,35}\bNAME\b[^\n]{0,10}\n\h*([^\n]*,[^\n]+)~iu', $text, $match)) {
            return [];
        }

        $parts = preg_split('/\h*[,|]\h*|\h{2,}/u', trim($match[1])) ?: [];
        if (count($parts) < 2 || count($parts) > 3) {
            return [];
        }

        $fields = [];
        foreach ($parts as $index => $part) {
            if ($index === 2 && preg_match('~^(?:N/?A|NONE|-+)$~iu', $part)) {
                break;
            }
            if (! preg_match("/^[\p{L} .'-]{2,100}$/u", $part)
                || ! preg_match('/\p{L}/u', $part)
                || preg_match('/\b(?:NAMES?|NATIONALITY|BIRTH|ADDRESS|SEX|LICENSE|EXPIRY|SIGNATURE)\b/iu', $part)) {
                return [];
            }
            $fields[['surname', 'first_name', 'middle_name'][$index]] = preg_replace('/(?<=\p{L}{2})\.$/u', '', $part) ?? $part;
        }

        return $fields;
    }

    /**
     * @param  array<string, string>  $labels
     * @return array<string, string>
     */
    private function columnNames(string $text, array $labels): array
    {
        $lines = explode("\n", $text);
        foreach (array_slice($lines, 0, -1) as $index => $line) {
            $headings = preg_split('/\h{2,}/', trim($line)) ?: [];
            $values = preg_split('/\h{2,}/', trim($lines[$index + 1])) ?: [];
            if (count($headings) < 2 || count($headings) !== count($values)) {
                continue;
            }
            $fields = [];
            foreach ($headings as $column => $heading) {
                foreach ($labels as $name => $label) {
                    if (preg_match('~^(?:'.$label.')\h*[:.]?$~iu', $heading) && preg_match("/^[\\p{L} .'-]{2,100}$/u", $values[$column])) {
                        $fields[$name] = $values[$column];
                        break;
                    }
                }
            }
            if (isset($fields['surname'], $fields['first_name'])) {
                return $fields;
            }
        }

        return [];
    }

    /** @param array<string, string> $fields */
    private function passportGivenNamesAgree(array $fields, string $mrz): bool
    {
        return VerificationScanFields::matches('first_name', $mrz, $fields['first_name'])
            || VerificationScanFields::matches('first_name', $mrz, trim($fields['first_name'].' '.($fields['middle_name'] ?? '')));
    }

    /** @param array<string, string> $fields */
    public function readable(string $text, string $idType, array $fields): bool
    {
        if (! VerificationScanFields::complete('identity_evidence', $fields)) {
            return false;
        }
        $typeEvidence = match ($idType) {
            'PASSPORT' => '/\bPASSPORT\b|^P[<A-Z][A-Z]{3}[^\n]{39}$/mi',
            'DRIVERS_LICENSE' => '/\b(?:DRIVER.?S\h+LICEN[CS]E|LICEN[CS]E\h+(?:NO\.?|NUMBER)|LAND\h+TRANSPORTATION\h+OFFICE)\b/i',
            'UMID' => '/\b(?:UMID|UNIFIED\h+MULTI[- ]?PURPOSE\h+ID|C\.?\h*R\.?\h*N\.?|COMMON\h+REFERENCE\h+NUMBER)\b/i',
            'NATIONAL_ID' => '/\b(?:PHILSYS|PCN|PHILIPPINE\h+IDENTIFICATION\h+(?:CARD|SYSTEM)|PAMBANSANG\h+PAGKAKAKILANLAN)\b/i',
            default => null,
        };
        if ($typeEvidence === null || ! preg_match($typeEvidence, $text)) {
            return false;
        }

        // A separately printed middle-name field must be legible, or explicitly marked absent.
        return isset($fields['middle_name'])
            || ! preg_match('/^\h*(?:MIDDLE\h*NAME|GITNANG\h+(?:APELYIDO|PANGALAN))\b/im', $text)
            || preg_match('/(?:MIDDLE\h*NAME|GITNANG\h+(?:APELYIDO|PANGALAN))\h*[:.]?\h*(?:\n\h*)?(?:N\/?A|NONE|-+)\h*$/im', $text)
            || preg_match('/(?:MIDDLE\h*NAME|GITNANG\h+(?:APELYIDO|PANGALAN))\h*[:.]?\h*(?:\z|\n\h*(?:DATE|BIRTH|NATIONALITY|SEX|ADDRESS|PASSPORT|PCN|CRN|LICENSE|SIGNATURE)\b)/im', $text);
    }

    /** @return array<string, string> */
    private function passportMrz(string $text): array
    {
        $text = preg_replace('/\h+/', '', strtoupper($text)) ?? '';
        preg_match_all('/^P[<A-Z][A-Z]{3}([A-Z<]{39})\n([A-Z0-9<]{9})([0-9])[A-Z0-9<]{34}$/m', $text, $matches, PREG_SET_ORDER);
        foreach ($matches as [, $names, $number, $check]) {
            $sum = 0;
            foreach (str_split($number) as $index => $character) {
                $value = $character === '<' ? 0 : (ctype_digit($character) ? (int) $character : ord($character) - 55);
                $sum += $value * [7, 3, 1][$index % 3];
            }
            if ($sum % 10 !== (int) $check || ! preg_match('/\d/', $number)) {
                continue;
            }
            // A full name field without trailing filler can be truncated in the MRZ.
            [$surname, $firstName] = array_pad(explode('<<', $names, 2), 2, '');

            return array_filter([
                'id_number' => rtrim($number, '<'),
                'surname' => $firstName !== '' ? trim(str_replace('<', ' ', $surname)) : null,
                'first_name' => str_ends_with($names, '<') ? trim(str_replace('<', ' ', $firstName)) : null,
            ]);
        }

        return [];
    }
}

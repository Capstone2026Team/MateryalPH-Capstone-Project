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
        $text = mb_substr(str_replace("\r", '', $text), 0, 65536);
        $fields = [];
        $labels = [
            'surname' => '(?:APELYIDO\h*[/|]\h*)?(?:LAST\h*NAME|SURNAME|APELYIDO)(?:\h*[/|]\h*APELYIDO)?',
            'first_name' => '(?:MGA\h+PANGALAN\h*[/|]\h*)?(?:GIVEN\h*NAMES?|FIRST\h*NAME|MGA\h+PANGALAN)(?:\h*[/|]\h*MGA\h+PANGALAN)?',
            'middle_name' => '(?:GITNANG\h+(?:APELYIDO|PANGALAN)\h*[/|]\h*)?(?:MIDDLE\h*NAME|GITNANG\h+(?:APELYIDO|PANGALAN))(?:\h*[/|]\h*GITNANG\h+(?:APELYIDO|PANGALAN))?',
            'suffix' => 'SUFFIX',
            'full_name' => '(?:FULL\s*(?:LEGAL\s*)?NAME|NAME)',
        ];
        foreach ($labels as $key => $label) {
            if (preg_match('~^\h*(?:'.$label.')\h*(?::|\.)?\h*(?:\n\h*)?([^\n]+)~miu', $text, $match)) {
                $value = trim($match[1]);
                $namePattern = $key === 'full_name' ? "/^[\p{L} .,'-]{2,}$/u" : "/^[\p{L} .'-]{2,}$/u";
                if (mb_strlen($value) <= ($key === 'suffix' ? 10 : ($key === 'full_name' ? 180 : 100))
                    && preg_match($namePattern, $value)
                    && ! preg_match('/\b(?:NAMES?|APELYIDO|PANGALAN|NATIONALITY|BIRTH|ADDRESS|SEX)\b/iu', $value)) {
                    $fields[$key] = $value;
                }
            }
        }
        // The licence prints all three names together under a single heading.
        if ($idType === 'DRIVERS_LICENSE' && preg_match('/LAST\s*NAME\s*,\s*FIRST\s*NAME\s*,\s*MIDDLE\s*NAME\h*\n([^\n]+)/iu', $text, $match)) {
            $parts = array_map('trim', explode(',', $match[1]));
            if (count($parts) === 3) {
                foreach (['surname', 'first_name', 'middle_name'] as $index => $key) {
                    if (preg_match("/^[\p{L} .'-]{2,100}$/u", $parts[$index])) {
                        $fields[$key] = $parts[$index];
                    }
                }
            }
        }
        $numberLabel = match ($idType) {
            'NATIONAL_ID' => '(?:PHILSYS\h+CARD\h+NUMBER|PCN|CARD\h*(?:NUMBER|NO\.?))',
            'DRIVERS_LICENSE' => '(?:LICENSE|LICENCE)\s*(?:NUMBER|NO\.?)',
            'PASSPORT' => 'PASSPORT\h*(?:NUMBER|NO\.?)',
            'UMID' => '(?:CRN|COMMON\s+REFERENCE\s+(?:NUMBER|NO\.?))',
        };
        $numberPattern = match ($idType) {
            'NATIONAL_ID' => '[0-9]{4}[- ]?[0-9]{4}[- ]?[0-9]{4}[- ]?[0-9]{4}',
            'DRIVERS_LICENSE' => '[A-Z][0-9]{2}[- ]?[0-9]{2}[- ]?[0-9]{6}',
            'PASSPORT' => '[A-Z]{1,2}[0-9]{6,8}[A-Z]?',
            'UMID' => '[0-9]{4}[- ]?[0-9]{7}[- ]?[0-9]',
        };
        if (preg_match('/\b'.$numberLabel.'\h*[:#]?\h*(?:\n\h*)?('.$numberPattern.')(?![A-Z0-9-])/mi', $text, $match)) {
            $fields['id_number'] = strtoupper($match[1]);
        }
        // Some cards print the number without a label or in a separate column.
        if (! isset($fields['id_number'])) {
            $pattern = match ($idType) {
                'NATIONAL_ID' => '/^\h*([0-9]{4}[- ][0-9]{4}[- ][0-9]{4}[- ][0-9]{4})\h*$/m',
                'DRIVERS_LICENSE' => '/\b([A-Z][0-9]{2}-[0-9]{2}-[0-9]{6})\b/',
                'UMID' => '/^\h*([0-9]{4}-[0-9]{7}-[0-9])\h*$/m',
                default => null,
            };
            if ($pattern !== null && preg_match($pattern, $text, $match)) {
                $fields['id_number'] = $match[1];
            }
        }
        if (! isset($fields['full_name']) && isset($fields['surname'], $fields['first_name'])) {
            $fullName = implode(' ', array_filter([$fields['first_name'], $fields['middle_name'] ?? '', $fields['surname'], $fields['suffix'] ?? '']));
            if (mb_strlen($fullName) <= 180) {
                $fields['full_name'] = $fullName;
            }
        }

        return $fields;
    }
}

<?php

declare(strict_types=1);

namespace App\Domain\Vendors;

final class VerificationDocumentDates
{
    public const FIELDS = ['issue_date', 'expiration_date'];

    private const MONTH = 'JAN(?:UARY)?|FEB(?:RUARY)?|MAR(?:CH)?|APR(?:IL)?|MAY|JUN(?:E)?|JUL(?:Y)?|AUG(?:UST)?|SEP(?:T(?:EMBER)?)?|OCT(?:OBER)?|NOV(?:EMBER)?|DEC(?:EMBER)?';

    /** @return array<string, string> */
    public static function read(string $text): array
    {
        $month = '(?:'.self::MONTH.')';
        $date = "(?:\d{4}[-/]\d{1,2}[-/]\d{1,2}|\d{1,2}[-/]\d{1,2}[-/]\d{4}|$month\.?\h+\d{1,2},?\h+\d{4}|\d{1,2}\h+$month\.?,?\h+\d{4})(?![\d/-])";
        $separator = '\h*[:.#-]?\h*(?:\n\h*)?';
        $issue = self::labelled($text, "(?:DATE\h+OF\h+(?:ISSUE|ISSUANCE|REGISTRATION)|ISSUE\h+DATE|ISSUANCE\h+DATE|REGISTRATION\h+DATE|ISSUED\h+ON)$separator($date)");
        if ($issue === null) {
            // Some LGUs label the issue date directly beneath the Mayor's Permit number.
            $issue = self::labelled($text, "(?:MAYOR.?S\h+)?PERMIT\h+(?:NUMBER|NO\.?)[^\n]*\n\h*DATE$separator($date)");
        }
        $expiration = self::labelled($text, "(?:DATE\h+OF\h+EXPIR(?:Y|ATION)|EXPIR(?:Y|ATION)(?:\h+DATE)?|EXPIR(?:ES|ING)(?:\h+ON)?|VALID\h+(?:UNTIL|THRU|THROUGH))$separator($date)");
        if (preg_match("~\bVALID\h+FROM$separator($date)\s+(?:TO|UNTIL|THRU|THROUGH|-)$separator($date)~iu", $text, $period)) {
            $issue ??= self::normalize($period[1]);
            $expiration ??= self::normalize($period[2]);
        }
        if ($issue !== null && $expiration !== null && $expiration < $issue) {
            $expiration = null;
        }

        return array_filter(['issue_date' => $issue, 'expiration_date' => $expiration]);
    }

    private static function labelled(string $text, string $pattern): ?string
    {
        preg_match_all('~\b'.$pattern.'~iu', $text, $matches);
        $dates = array_values(array_unique(array_filter(array_map(self::normalize(...), $matches[1]))));

        return count($dates) === 1 ? $dates[0] : null;
    }

    private static function normalize(string $value): ?string
    {
        if (preg_match('~^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$~', $value, $parts)) {
            [, $year, $month, $day] = array_map('intval', $parts);
        } elseif (preg_match('~^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$~', $value, $parts)) {
            [, $first, $second, $year] = array_map('intval', $parts);
            if ($first <= 12 && $second <= 12 && $first !== $second) {
                return null;
            }
            [$month, $day] = $first > 12 ? [$second, $first] : [$first, $second];
        } else {
            $parts = preg_split('/[.,\s]+/', $value, flags: PREG_SPLIT_NO_EMPTY);
            if ($parts === false || count($parts) !== 3) {
                return null;
            }
            [$monthName, $day] = ctype_digit($parts[0]) ? [$parts[1], $parts[0]] : [$parts[0], $parts[1]];
            $month = array_search(strtoupper(substr($monthName, 0, 3)), explode(' ', 'JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC'), true);
            $month = $month === false ? 0 : $month + 1;
            $day = (int) $day;
            $year = (int) $parts[2];
        }

        return checkdate($month, $day, $year) ? sprintf('%04d-%02d-%02d', $year, $month, $day) : null;
    }
}

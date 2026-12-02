<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Vendors\IdentityTextParser;
use PHPUnit\Framework\TestCase;

final class IdentityTextParserTest extends TestCase
{
    public function test_dates_are_read_from_issue_and_expiry_labels_not_birth_dates(): void
    {
        $parser = new IdentityTextParser;
        $details = "Surname: SANTOS\nGiven Names: JUAN\nPassport No: P1234567A\nDate of Birth: 1 JAN 1990";
        $fields = $parser->parse($details."\nDate of Issue: 25 NOV 2026\nDate of Expiry: 24 NOV 2036", 'PASSPORT');
        self::assertSame('2026-11-25', $fields['issue_date']);
        self::assertSame('2036-11-24', $fields['expiration_date']);
        self::assertArrayNotHasKey('expiration_date', $parser->parse($details."\nExpiration date: 2027-11-05\nExpiry Date: 2027-11-06", 'PASSPORT'));
        self::assertArrayNotHasKey('issue_date', $parser->parse($details, 'PASSPORT'));
    }

    public function test_passport_fallback_reads_a_complete_mrz_with_a_valid_number_check_digit(): void
    {
        $parser = new IdentityTextParser;
        $names = 'P<PHL'.str_pad('SAMPLE<<JUAN', 39, '<');
        $details = str_pad('PHL9001011F3501012', 34, '<');
        $fields = $parser->parse($names."\n".'P1234567A1'.$details, 'PASSPORT');
        self::assertSame('P1234567A', $fields['id_number']);
        self::assertSame('JUAN SAMPLE', $fields['full_name']);
        self::assertSame([], $parser->parse($names."\n".'P1234567A2'.$details, 'PASSPORT'));
    }

    public function test_supported_ids_extract_only_labelled_applicable_fields(): void
    {
        $parser = new IdentityTextParser;
        foreach ([
            'NATIONAL_ID' => "APELYIDO / LAST NAME\nDELA CRUZ\nMGA PANGALAN / GIVEN NAMES\nJUAN JOSE\nGITNANG APELYIDO / MIDDLE NAME\nSANTOS\nPCN: 1234-5678-9012-3456",
            'DRIVERS_LICENSE' => "Last Name, First Name, Middle Name\nDELA CRUZ, JUAN JOSE, SANTOS\nLicense No: N01-23-456789",
            'PASSPORT' => "Surname: DELA CRUZ\nGiven Names: JUAN JOSE\nMiddle Name: SANTOS\nPassport No: P1234567A",
            'UMID' => "SURNAME\nDELA CRUZ\nGIVEN NAME\nJUAN JOSE\nMIDDLE NAME\nSANTOS\nCRN: 1234-5678901-2",
        ] as $type => $text) {
            $result = $parser->parse($text."\nDate of Birth: 1990-01-01\nAddress: Sample Private Address", $type);
            self::assertSame('DELA CRUZ', $result['surname'], $type);
            self::assertSame('JUAN JOSE', $result['first_name'], $type);
            self::assertSame('JUAN JOSE SANTOS DELA CRUZ', $result['full_name'], $type);
            self::assertArrayHasKey('id_number', $result, $type);
            self::assertArrayNotHasKey('date_of_birth', $result);
            self::assertArrayNotHasKey('address', $result);
        }
    }

    public function test_unsupported_ids_noise_and_executable_text_produce_no_suggestions(): void
    {
        $parser = new IdentityTextParser;
        self::assertSame([], $parser->parse('Name: Sample Name', 'OTHER'));
        self::assertSame([], $parser->parse("Republic of the Philippines\nAddress\nSample City", 'NATIONAL_ID'));
        self::assertSame([], $parser->parse("Surname: <script>alert(1)</script>\nPCN: not a number", 'NATIONAL_ID'));
        self::assertSame([], $parser->parse("Surname\nGiven Names\nDate of Birth", 'NATIONAL_ID'));
    }

    public function test_licence_reads_a_comma_separated_surname_and_the_remaining_names_as_printed(): void
    {
        $parser = new IdentityTextParser;
        $text = "NON-PROFESSIONAL DRIVER'S LICENSE\nLast Name. First Name. Middle Name\nDE LOS REYES,  ANA MARIA SANTOS\n"
            ."License No.    Expiration Date    Agency Code\nN01 - 23 - 456789    2030/01/01    N01";
        $fields = $parser->parse($text, 'DRIVERS_LICENSE');

        self::assertSame([
            'surname' => 'DE LOS REYES',
            'first_name' => 'ANA MARIA SANTOS',
            'id_number' => 'N01-23-456789',
            'full_name' => 'ANA MARIA SANTOS DE LOS REYES',
        ], $fields);
        self::assertTrue($parser->readable($text, 'DRIVERS_LICENSE', $fields));
        $uncertain = str_replace('SANTOS', '�', $text);
        self::assertFalse($parser->readable($uncertain, 'DRIVERS_LICENSE', $parser->parse($uncertain, 'DRIVERS_LICENSE')));
    }

    public function test_licence_ocr_does_not_guess_digit_positions(): void
    {
        $parser = new IdentityTextParser;
        self::assertSame(['id_number' => 'O01-23-456789'], $parser->parse('License No: O01-23-456789', 'DRIVERS_LICENSE'));
        self::assertSame([], $parser->parse('License No: OO1-23-456789', 'DRIVERS_LICENSE'));
        self::assertSame([], $parser->parse('NO1-23-456789', 'DRIVERS_LICENSE'));
    }

    public function test_passport_rejects_conflicting_mrz_and_printed_document_numbers(): void
    {
        $parser = new IdentityTextParser;
        $mrz = 'P<PHL'.str_pad('SAMPLE<<JUAN', 39, '<')."\n".'P1234567A1'.str_pad('PHL9001011F3501012', 34, '<');
        self::assertSame([], $parser->parse("Passport No: P7654321A\nSurname: SAMPLE\nGiven names: JUAN\n".$mrz, 'PASSPORT'));
        self::assertSame('P1234567A', $parser->parse("Passport No: P1234567A\nSurname: SAMPLE\nGiven names: JUAN\n".$mrz, 'PASSPORT')['id_number']);
    }

    public function test_ocr_columns_and_split_umid_digits_require_readable_names_and_number(): void
    {
        $parser = new IdentityTextParser;
        $text = "UNIFIED MULTI-PURPOSE ID\nSURNAME   GIVEN NAME   MIDDLE NAME\nDELA CRUZ   JUAN JOSE   SANTOS\nC.R.N. - 0001 234 5678 9";
        $fields = $parser->parse($text, 'UMID');
        self::assertSame('0001-2345678-9', $fields['id_number']);
        self::assertSame('JUAN JOSE SANTOS DELA CRUZ', $fields['full_name']);
        self::assertTrue($parser->readable($text, 'UMID', $fields));
        self::assertFalse($parser->readable($text, 'DRIVERS_LICENSE', $fields));
        self::assertFalse($parser->readable('UMID', 'UMID', ['id_number' => '0001-2345678-9']));
    }

    public function test_optional_middle_name_is_not_invented_or_required_when_marked_absent(): void
    {
        $parser = new IdentityTextParser;
        $text = "PhilSys\nLast Name: SAMPLE\nGiven Names: JUAN\nMiddle Name: N/A\nPCN: 1234-5678-9012-3456";
        $fields = $parser->parse($text, 'NATIONAL_ID');
        self::assertArrayNotHasKey('middle_name', $fields);
        self::assertTrue($parser->readable($text, 'NATIONAL_ID', $fields));
        self::assertFalse($parser->readable(str_replace('N/A', '???', $text), 'NATIONAL_ID', $fields));
        self::assertArrayNotHasKey('id_number', $parser->parse('PSN: 1234-5678-9012', 'NATIONAL_ID'));
    }
}

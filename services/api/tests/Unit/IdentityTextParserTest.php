<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Vendors\IdentityTextParser;
use PHPUnit\Framework\TestCase;

final class IdentityTextParserTest extends TestCase
{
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
}

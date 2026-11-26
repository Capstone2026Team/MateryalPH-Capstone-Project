<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Vendors\BusinessEvidenceTextParser;
use App\Infrastructure\Ocr\TesseractBusinessEvidenceTextExtractor;
use App\Infrastructure\Ocr\TesseractImageReader;
use Illuminate\Config\Repository;
use Illuminate\Process\Factory;
use PHPUnit\Framework\TestCase;

final class BusinessEvidenceTextParserTest extends TestCase
{
    public function test_bir_cor_reads_labelled_tax_values_without_inventing_a_branch_or_vat_status(): void
    {
        $parser = new BusinessEvidenceTextParser;
        self::assertSame([
            'tin' => '123-456-789-00001',
            'vat_category' => 'VAT',
            'bir_cor_reference' => '001RC20250000000001',
            'trade_name' => 'SAMPLE TRADING',
        ], $parser->parse("OCN: 001RC20250000000001\nTIN & BRANCH CODE     NAME OF TAXPAYER    TIN ISSUANCE DATE\n123-456-789-00001     SAMPLE COMPANY\nTRADE NAME 1: SAMPLE TRADING    CATEGORY\nVALUE-ADDED TAX 2550Q", 'bir_cor'));
        self::assertSame(['tin' => '123-456-789-001', 'vat_category' => 'NON_VAT'], $parser->parse("TIN: 123456789\nBranch Code: 001\nVAT Registration Status: NON-VAT REGISTERED", 'bir_cor'));
        self::assertSame([], $parser->parse("TIN: 123-456-789\nPercentage Tax 2551Q\nRegistered Address: SAMPLE STREET", 'bir_cor'));
    }

    public function test_registration_and_permit_only_supply_their_applicable_fields(): void
    {
        $parser = new BusinessEvidenceTextParser;
        self::assertSame(['registered_name' => 'SAMPLE HARDWARE', 'registration_date' => '2022-05-14'], $parser->parse("This is to certify that\n\nSAMPLE HARDWARE\nAs a business name, or firm or style was registered in this office on May 14, 2022 by:\nSample Owner", 'business_registration'));
        self::assertSame(['registered_name' => 'SAMPLE OPC', 'registration_date' => '2024-04-08'], $parser->parse("Company Name: SAMPLE OPC\nGiven this 8th day of April 2024", 'business_registration'));
        self::assertSame(['registered_name' => 'SAMPLE COOPERATIVE'], $parser->parse("Name of Cooperative: SAMPLE COOPERATIVE\nDate of registration: 2024-02-30", 'business_registration'));
        self::assertSame(['trade_name' => 'SAMPLE TRADING'], $parser->parse("Business / Trade Name: SAMPLE TRADING\nMayor’s Permit Number: 00000\nValid until December 31, 2024", 'lgu_permit'));
    }

    public function test_pdf_text_layer_is_parsed_without_returning_raw_text(): void
    {
        $processes = new Factory;
        $processes->fake(['pdftotext *' => $processes->result("OCN: 001RC20250000000001\nTIN & BRANCH CODE: 123-456-789-000\nRegistered address: SAMPLE STREET")]);
        $extractor = new TesseractBusinessEvidenceTextExtractor(new TesseractImageReader(new Repository, $processes), new BusinessEvidenceTextParser);

        self::assertSame(['status' => 'EXTRACTED', 'confidence' => null, 'suggestions' => [
            'tin' => '123-456-789-000',
            'bir_cor_reference' => '001RC20250000000001',
        ]], $extractor->extract('validated-document.pdf', 'application/pdf', 'bir_cor'));
    }
}

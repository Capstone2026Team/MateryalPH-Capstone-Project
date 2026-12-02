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
        ], $parser->parse("| OCN: 001RC20250000000001\nTIN & BRANCH CODE     NAME OF TAXPAYER    TIN ISSUANCE DATE\n123-456-789-00001     SAMPLE COMPANY\nTRADE NAME 1: SAMPLE TRADING    CATEGORY\nVALUE-ADDED TAX 2550Q", 'bir_cor'));
        self::assertSame(['tin' => '123-456-789-001', 'vat_category' => 'NON_VAT'], $parser->parse("TIN: 123456789\nBranch Code: 001\nVAT Registration Status: NON-VAT REGISTERED", 'bir_cor'));
        self::assertSame(['tin' => '123-456-789-001', 'vat_category' => 'NON_VAT'], $parser->parse("TIN: 123-456-789-001\nPercentage Tax (Sec. 116) 2551Q", 'bir_cor'));
        self::assertSame([], $parser->parse("TIN: 123-456-789\nPercentage Tax 2551Q\nRegistered Address: SAMPLE STREET", 'bir_cor'));
    }

    public function test_registration_and_permit_only_supply_their_applicable_fields(): void
    {
        $parser = new BusinessEvidenceTextParser;
        self::assertSame(['registered_name' => 'SAMPLE HARDWARE', 'document_number' => '0001234'], $parser->parse("This is to certify that\n\nSAMPLE HARDWARE\nAs a business name, or firm or style was registered in this office on May 14, 2022 by:\nSample Owner\nBusiness Name No. 0001234\nOR No. 4444444", 'business_registration'));
        self::assertSame(['registered_name' => 'SAMPLE HOME CENTER', 'document_number' => '00001234'], $parser->parse("THIS ISTOCERTY THAT\n. SAMPLE HOME CENTER\nBarangay Sample, Sample City (Sole Prop.)\nis a business name registered in this office pursuant to applicable law\nBusiness Name No. 00001234", 'business_registration'));
        self::assertSame(['registered_name' => 'SAMPLE OPC', 'document_number' => 'CS202400001'], $parser->parse("Company Reg. No.\nCS202400001\nThis is to certify that SAMPLE OPC is duly incorporated\nGiven this 8th day of April 2024", 'business_registration'));
        self::assertSame(['registered_name' => 'SAMPLE COOPERATIVE'], $parser->parse("Name of Cooperative: SAMPLE COOPERATIVE\nDate of registration: 2024-02-30", 'business_registration'));
        self::assertSame(['document_number' => '00000', 'issue_date' => '2024-01-15', 'expiration_date' => '2024-12-31'], $parser->parse("Business / Trade Name: SAMPLE TRADING\nMayor’s Permit Number: 00000\nDate: January 15, 2024\nValid until December 31, 2024", 'lgu_permit'));
        self::assertSame([], $parser->parse("BIN: 111-2222\nOR No. 234567\nBusiness / Trade Name: SAMPLE TRADING", 'lgu_permit'));
    }

    public function test_registration_uses_the_printed_validity_period(): void
    {
        $parser = new BusinessEvidenceTextParser;
        $text = "Business Name: SAMPLE TRADING\nBusiness Name No. 00123\nValid from 29 FEB 2024 to 28 February 2029";
        self::assertSame([
            'registered_name' => 'SAMPLE TRADING',
            'document_number' => '00123',
            'issue_date' => '2024-02-29',
            'expiration_date' => '2029-02-28',
        ], $parser->parse($text, 'business_registration'));
        self::assertArrayNotHasKey('expiration_date', $parser->parse("Date of Issue: 2025-01-12\nValid until 11/5/2025", 'business_registration'));
        self::assertArrayNotHasKey('expiration_date', $parser->parse("Date of Issue: 2025-01-12\nValid until 2024-01-12", 'business_registration'));
    }

    public function test_unrenderable_pdf_cannot_pass_on_a_text_layer(): void
    {
        $processes = new Factory;
        $processes->fake(['*--list-langs*' => $processes->result("eng\n"), '*pdftoppm*' => $processes->result('', exitCode: 1)]);
        $extractor = new TesseractBusinessEvidenceTextExtractor(new TesseractImageReader(new Repository, $processes), new BusinessEvidenceTextParser);

        self::assertSame(['status' => 'FAILED', 'confidence' => null, 'suggestions' => []], $extractor->extract('validated-document.pdf', 'application/pdf', 'bir_cor'));
    }

    public function test_dti_certificate_number_supplies_the_registration_number(): void
    {
        $parser = new BusinessEvidenceTextParser;
        $text = "Department of Trade and Industry\nThis is to certify that\nSAMPLE TUTORIAL SERVICES\nSample City\nis a business name registered in this office pursuant to law\nRepublic Act No. 3883\nThis certificate issued to\nSample Owner\nCERTIFICATE OF\nBUSINESS NAME REGISTRATION\nCertificate No. 00123456\nOR No. 87654321";
        self::assertSame(['registered_name' => 'SAMPLE TUTORIAL SERVICES', 'document_number' => '00123456'], $parser->parse($text, 'business_registration'));
        self::assertTrue($parser->readable($text, 'business_registration', $parser->parse($text, 'business_registration')));
        self::assertSame(['registered_name' => 'SAMPLE TUTORIAL SERVICES'], $parser->parse(str_replace('Certificate No. 00123456', '', $text), 'business_registration'));
        self::assertArrayNotHasKey('document_number', $parser->parse("DTI Training Certificate\nRegistered Business Name: SAMPLE TRAINING\nCertificate No. 00123456", 'business_registration'));
        self::assertArrayNotHasKey('document_number', $parser->parse("Certificate of Business Name Registration\nRegistered Business Name: SAMPLE TRADING\nCertificate No. 00123456", 'business_registration'));
    }

    public function test_incomplete_or_wrong_document_does_not_pass_quality_gate(): void
    {
        $parser = new BusinessEvidenceTextParser;
        $partial = "BIR Form 2303\nVAT Status: VAT";
        self::assertFalse($parser->readable($partial, 'bir_cor', $parser->parse($partial, 'bir_cor')));
        self::assertFalse($parser->readable('BIR Tax Return', 'bir_cor', ['tin' => '123-456-789-000', 'vat_category' => 'VAT']));
        self::assertFalse($parser->readable('Official receipt', 'lgu_permit', ['document_number' => '123456']));
        self::assertTrue($parser->readable('Business Permit', 'lgu_permit', ['document_number' => '123456']));
    }

    public function test_bir_layout_without_printed_vat_classification_accepts_its_readable_tin(): void
    {
        $parser = new BusinessEvidenceTextParser;
        $text = "BIR Certificate of Registration\nTIN & BRANCH CODE     NAME OF TAXPAYER\n123-456-789-00000     SAMPLE TRADING\nOCN: 001RC20250000000001\nBUSINESS INFORMATION DETAILS\nTRADE NAME 1: SAMPLE TRADING\nREMINDERS\nPercentage tax and value-added tax returns are filed when applicable.";
        $fields = $parser->parse($text, 'bir_cor');
        self::assertSame('123-456-789-00000', $fields['tin']);
        self::assertSame('001RC20250000000001', $fields['bir_cor_reference']);
        self::assertArrayNotHasKey('vat_category', $fields);
        self::assertTrue($parser->readable($text, 'bir_cor', $fields));
        self::assertFalse($parser->readable($text."\nVAT Status: ???", 'bir_cor', $fields));
    }

    public function test_uncertain_optional_bir_text_does_not_discard_a_readable_tin(): void
    {
        $path = (string) tempnam(sys_get_temp_dir(), 'bir-confidence-test-');
        $image = imagecreatetruecolor(800, 500);
        imagepng($image, $path);
        imagedestroy($image);
        try {
            foreach (['trade_name', 'bir_cor_reference', 'tin'] as $uncertain) {
                $tsv = [];
                foreach ([
                    ['heading', 'Certificate of Registration'],
                    ['tin', 'TIN: 123-456-789-00000'],
                    ['bir_cor_reference', 'OCN: 001RC20250000000001'],
                    ['trade_name', 'Trade Name: SAMPLE TRADING'],
                ] as $index => [$field, $line]) {
                    foreach (explode(' ', $line) as $wordIndex => $word) {
                        $confidence = $field === $uncertain && $wordIndex > 0 ? 23 : 96;
                        $tsv[] = implode("\t", [5, 1, 1, 1, $index + 1, $wordIndex + 1, 10 + $wordIndex * 90, 20 + $index * 40, 80, 20, $confidence, $word]);
                    }
                }
                $processes = new Factory;
                $processes->fake(['*--list-langs*' => $processes->result("eng\n"), '*' => $processes->result(implode("\n", $tsv))]);
                $extractor = new TesseractBusinessEvidenceTextExtractor(new TesseractImageReader(new Repository, $processes), new BusinessEvidenceTextParser);
                $result = $extractor->extract($path, 'image/png', 'bir_cor');
                self::assertSame($uncertain === 'tin' ? 'FAILED' : 'EXTRACTED', $result['status'], $uncertain);
                self::assertArrayNotHasKey($uncertain, $result['suggestions']);
                if ($uncertain !== 'tin') {
                    self::assertSame('123-456-789-00000', $result['suggestions']['tin']);
                }
            }
        } finally {
            @unlink($path);
        }
    }

    public function test_rendered_bir_pdf_extracts_full_tin_and_declared_vat(): void
    {
        $processes = new Factory;
        $reader = new TesseractImageReader(new Repository, $processes);
        if (! $reader->available() || ! $processes->newPendingProcess()->timeout(2)->run(['pdftoppm', '-v'])->successful()) {
            self::markTestSkipped('Local Tesseract and Poppler are required.');
        }
        $stream = "BT /F1 24 Tf 40 750 Td (BIR Certificate of Registration) Tj 0 -45 Td (TIN: 123-456-789-000) Tj 0 -45 Td (VAT Status: NON-VAT) Tj ET\n";
        $objects = [
            '<< /Type /Catalog /Pages 2 0 R >>',
            '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
            '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',
            '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
            '<< /Length '.strlen($stream)." >>\nstream\n".$stream.'endstream',
        ];
        $pdf = "%PDF-1.4\n";
        $xref = "xref\n0 6\n0000000000 65535 f \n";
        foreach ($objects as $index => $body) {
            $xref .= sprintf("%010d 00000 n \n", strlen($pdf));
            $pdf .= ($index + 1)." 0 obj\n".$body."\nendobj\n";
        }
        $pdf .= $xref."trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n".strlen($pdf)."\n%%EOF\n";
        $path = (string) tempnam(sys_get_temp_dir(), 'synthetic-bir-pdf-');
        try {
            file_put_contents($path, $pdf);
            $result = (new TesseractBusinessEvidenceTextExtractor($reader, new BusinessEvidenceTextParser))->extract($path, 'application/pdf', 'bir_cor');
            self::assertSame('EXTRACTED', $result['status']);
            self::assertSame(['tin' => '123-456-789-000', 'vat_category' => 'NON_VAT'], $result['suggestions']);
            self::assertSame($pdf, file_get_contents($path));
        } finally {
            @unlink($path);
        }
    }
}

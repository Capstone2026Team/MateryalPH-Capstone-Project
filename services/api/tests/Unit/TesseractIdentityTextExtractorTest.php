<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Vendors\BusinessEvidenceTextParser;
use App\Domain\Vendors\IdentityTextParser;
use App\Infrastructure\Ocr\TesseractBusinessEvidenceTextExtractor;
use App\Infrastructure\Ocr\TesseractIdentityTextExtractor;
use App\Infrastructure\Ocr\TesseractImageReader;
use Illuminate\Config\Repository;
use Illuminate\Process\Factory;
use PHPUnit\Framework\TestCase;

final class TesseractIdentityTextExtractorTest extends TestCase
{
    public function test_installed_engine_reads_synthetic_supported_ids(): void
    {
        $reader = new TesseractImageReader(new Repository(['materyalph' => ['compliance_ocr' => ['driver' => 'tesseract']]]), new Factory);
        if (! $reader->available()) {
            self::markTestSkipped('Local Tesseract and English data are required.');
        }
        $extractor = new TesseractIdentityTextExtractor($reader, new IdentityTextParser);
        foreach ([
            'NATIONAL_ID' => 'PCN: 1234-5678-9012-3456',
            'DRIVERS_LICENSE' => 'License No: N12-23-456789',
            'PASSPORT' => 'Passport No: P1234567A',
            'UMID' => 'CRN: 1234-5678901-2',
        ] as $type => $number) {
            $path = (string) tempnam(sys_get_temp_dir(), 'synthetic-id-test-');
            try {
                $image = imagecreatetruecolor(1400, 400);
                imagefill($image, 0, 0, imagecolorallocate($image, 255, 255, 255));
                $ink = imagecolorallocate($image, 0, 0, 0);
                foreach (['SAMPLE DOCUMENT', 'Surname: DELA CRUZ', 'Given Names: JUAN', 'Middle Name: SANTOS', $number] as $index => $line) {
                    imagestring($image, 5, 40, 30 + 60 * $index, $line, $ink);
                }
                imagepng($image, $path);
                imagedestroy($image);
                $result = $extractor->extract($path, 'image/png', $type);
                self::assertSame('EXTRACTED', $result['status'], $type);
                self::assertSame('DELA CRUZ', $result['suggestions']['surname'], $type);
                self::assertSame('JUAN', $result['suggestions']['first_name'], $type);
                self::assertSame('SANTOS', $result['suggestions']['middle_name'], $type);
                self::assertSame(explode(': ', $number, 2)[1], $result['suggestions']['id_number'], $type);
                self::assertArrayNotHasKey('text', $result);
                self::assertFileExists($path);
            } finally {
                @unlink($path);
            }
        }
    }

    public function test_low_resolution_and_missing_engine_do_not_pass(): void
    {
        $processes = new Factory;
        $processes->fake(['*' => $processes->result('No languages available', exitCode: 1)]);
        $extractor = new TesseractIdentityTextExtractor(new TesseractImageReader(new Repository, $processes), new IdentityTextParser);
        self::assertSame('UNAVAILABLE', $extractor->extract('unused', 'application/pdf', 'PASSPORT')['status']);
        self::assertSame(['status' => 'UNAVAILABLE', 'confidence' => null, 'suggestions' => []], $extractor->extract('unused', 'image/png', 'NATIONAL_ID'));
    }

    public function test_shared_preprocessing_reads_an_angled_id_and_a_loosely_framed_permit(): void
    {
        $reader = new TesseractImageReader(new Repository, new Factory);
        if (! $reader->available()) {
            self::markTestSkipped('Local Tesseract and English data are required.');
        }
        $identity = new TesseractIdentityTextExtractor($reader, new IdentityTextParser);
        $business = new TesseractBusinessEvidenceTextExtractor($reader, new BusinessEvidenceTextParser);
        $path = (string) tempnam(sys_get_temp_dir(), 'angled-verification-test-');
        try {
            $card = imagecreatetruecolor(580, 340);
            imagefill($card, 0, 0, 0xFFFFFF);
            foreach (["DRIVER'S LICENSE", 'Last Name. First Name. Middle Name', 'SAMPLE, ANA MARIA', 'License No: N12-23-456789'] as $index => $line) {
                imagestring($card, 5, 75, 50 + 65 * $index, $line, 0);
            }
            $background = 0x292B30;
            $photo = imagecreatetruecolor(1420, 1000);
            imagefill($photo, 0, 0, $background);
            $tilted = imagerotate($card, 18, $background);
            self::assertInstanceOf(\GdImage::class, $tilted);
            imagecopy($photo, $tilted, 200, 270, 0, 0, imagesx($tilted), imagesy($tilted));
            imagepng($photo, $path);
            $id = $identity->extract($path, 'image/png', 'DRIVERS_LICENSE');
            self::assertSame('EXTRACTED', $id['status']);
            self::assertSame('ANA MARIA SAMPLE', $id['suggestions']['full_name']);
            self::assertSame('N12-23-456789', $id['suggestions']['id_number']);

            imagefill($card, 0, 0, 0xFFFFFF);
            imagestring($card, 5, 90, 100, 'MAYORS BUSINESS PERMIT', 0);
            imagestring($card, 5, 90, 165, 'Permit No: 2026-12345', 0);
            imagefill($photo, 0, 0, $background);
            for ($y = 0; $y < imagesy($card); $y++) {
                $inset = (int) ($y * 0.25);
                imagecopyresampled($photo, $card, 505 + $inset, 290 + $y, 0, $y, imagesx($card) - $inset * 2, 1, imagesx($card), 1);
            }
            imagepng($photo, $path);
            $permit = $business->extract($path, 'image/png', 'lgu_permit');
            self::assertSame('EXTRACTED', $permit['status']);
            self::assertSame('2026-12345', $permit['suggestions']['document_number']);
        } finally {
            @unlink($path);
        }
    }

    public function test_a_low_confidence_number_does_not_pass_even_when_the_rest_is_clear(): void
    {
        $tsv = implode("\n", [
            "5\t1\t1\t1\t1\t1\t10\t10\t80\t20\t96\tSurname:",
            "5\t1\t1\t1\t1\t2\t98\t10\t80\t20\t96\tSANTOS",
            "5\t1\t1\t1\t2\t1\t10\t40\t120\t20\t96\tGiven Names:",
            "5\t1\t1\t1\t2\t2\t138\t40\t70\t20\t96\tANA",
            "5\t1\t1\t1\t3\t1\t10\t70\t45\t20\t96\tPCN:",
            "5\t1\t1\t1\t3\t2\t63\t70\t200\t20\t23\t1234-5678-9012-3456",
        ]);
        $processes = new Factory;
        $processes->fake(['*--list-langs*' => $processes->result("eng\n"), '*' => $processes->result($tsv)]);
        $extractor = new TesseractIdentityTextExtractor(new TesseractImageReader(new Repository, $processes), new IdentityTextParser);
        $path = (string) tempnam(sys_get_temp_dir(), 'uncertain-identification-test-');
        try {
            $image = imagecreatetruecolor(800, 400);
            imagepng($image, $path);
            imagedestroy($image);
            self::assertSame(['status' => 'FAILED', 'confidence' => null, 'suggestions' => []], $extractor->extract($path, 'image/png', 'NATIONAL_ID'));
        } finally {
            @unlink($path);
        }
    }

    public function test_rotated_document_is_retried_and_partial_ocr_remains_a_failure(): void
    {
        $reader = new TesseractImageReader(new Repository, new Factory);
        if (! $reader->available()) {
            self::markTestSkipped('Local Tesseract and English data are required.');
        }
        $extractor = new TesseractIdentityTextExtractor($reader, new IdentityTextParser);
        $path = (string) tempnam(sys_get_temp_dir(), 'rotated-identification-test-');
        try {
            $image = imagecreatetruecolor(1400, 400);
            imagefill($image, 0, 0, 0xFFFFFF);
            foreach (['UNIFIED MULTI-PURPOSE ID', 'Surname: SAMPLE', 'Given Names: JUAN', 'CRN: 1234-5678901-2'] as $index => $line) {
                imagestring($image, 5, 40, 30 + 60 * $index, $line, 0);
            }
            $rotated = imagerotate($image, 90, 0xFFFFFF);
            self::assertInstanceOf(\GdImage::class, $rotated);
            imagepng($rotated, $path);
            self::assertSame('1234-5678901-2', $extractor->extract($path, 'image/png', 'UMID')['suggestions']['id_number'] ?? null);

            imagefilledrectangle($image, 0, 130, 1399, 399, 0xFFFFFF);
            imagepng($image, $path);
            self::assertSame('FAILED', $extractor->extract($path, 'image/png', 'UMID')['status']);
            imagedestroy($rotated);
            imagedestroy($image);
        } finally {
            @unlink($path);
        }
    }
}

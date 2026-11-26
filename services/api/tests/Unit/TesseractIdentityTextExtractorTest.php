<?php

declare(strict_types=1);

namespace Tests\Unit;

use App\Domain\Vendors\IdentityTextParser;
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
            'DRIVERS_LICENSE' => 'License No: N01-23-456789',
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
                self::assertArrayHasKey('id_number', $result['suggestions'], $type);
                self::assertArrayNotHasKey('text', $result);
                self::assertFileExists($path);
            } finally {
                @unlink($path);
            }
        }
    }

    public function test_pdf_and_missing_engine_allow_manual_entry(): void
    {
        $processes = new Factory;
        $processes->fake(['*' => $processes->result('No languages available', exitCode: 1)]);
        $extractor = new TesseractIdentityTextExtractor(new TesseractImageReader(new Repository, $processes), new IdentityTextParser);
        self::assertSame('FAILED', $extractor->extract('unused', 'application/pdf', 'PASSPORT')['status']);
        self::assertSame(['status' => 'UNAVAILABLE', 'confidence' => null, 'suggestions' => []], $extractor->extract('unused', 'image/png', 'NATIONAL_ID'));
    }
}

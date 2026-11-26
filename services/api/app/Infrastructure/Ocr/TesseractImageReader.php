<?php

declare(strict_types=1);

namespace App\Infrastructure\Ocr;

use App\Domain\Catalog\ImageContentValidator;
use Illuminate\Contracts\Config\Repository;
use Illuminate\Process\Factory;
use RuntimeException;
use Throwable;

/** Bounded local OCR. Raw text exists only in memory while a domain parser reads it. */
final class TesseractImageReader
{
    private const MAX_OUTPUT_BYTES = 1_048_576;

    public function __construct(private readonly Repository $config, private readonly Factory $processes) {}

    public function available(): bool
    {
        try {
            $result = $this->processes->newPendingProcess()->timeout(3)->run([$this->binary(), '--list-langs']);

            return $result->successful() && (bool) preg_match('/^eng\s*$/m', $result->output());
        } catch (Throwable) {
            return false;
        }
    }

    /**
     * @param  list<array{string, bool, float}>  $passes
     * @return array{status: string, confidence: ?float, text: string}
     */
    public function read(string $path, string $contentType, array $passes = [['6', false, 0.0], ['11', true, 0.0]]): array
    {
        if ($contentType === 'application/pdf') {
            return $this->readPdf($path, $passes);
        }
        if ($this->config->get('materyalph.compliance_ocr.driver', 'tesseract') !== 'tesseract' || ! $this->available()) {
            return ['status' => 'UNAVAILABLE', 'confidence' => null, 'text' => ''];
        }
        $imagePaths = [];
        try {
            if (! in_array($contentType, ['image/jpeg', 'image/png', 'image/webp'], true)) {
                return ['status' => 'FAILED', 'confidence' => null, 'text' => ''];
            }
            $texts = [];
            $confidences = [];
            $deadline = microtime(true) + max(1, min(30, (int) $this->config->get('materyalph.compliance_ocr.timeout_seconds', 15)));
            foreach ($passes as [$mode, $contrast, $top]) {
                $remaining = (int) ceil($deadline - microtime(true));
                if ($remaining < 1) {
                    break;
                }
                $imagePath = $this->prepareImage($path, $contrast, $top);
                if ($imagePath !== null) {
                    $imagePaths[] = $imagePath;
                } elseif ($top > 0) {
                    continue;
                }
                try {
                    $output = $this->recognize($imagePath ?? $path, $mode, $remaining);
                } catch (Throwable) {
                    continue;
                }
                if ($output === null) {
                    continue;
                }
                [$text, $confidence] = $this->readTsv($output);
                if (trim($text) !== '') {
                    $texts[] = $text;
                }
                if ($confidence !== null) {
                    $confidences[] = $confidence;
                }
            }

            return ['status' => $texts === [] ? 'FAILED' : 'EXTRACTED',
                'confidence' => $confidences === [] ? null : round(array_sum($confidences) / count($confidences), 4),
                'text' => implode("\n", $texts)];
        } catch (Throwable) {
            return ['status' => 'FAILED', 'confidence' => null, 'text' => ''];
        } finally {
            foreach ($imagePaths as $imagePath) {
                @unlink($imagePath);
            }
        }
    }

    /**
     * @param  list<array{string, bool, float}>  $passes
     * @return array{status: string, confidence: ?float, text: string}
     */
    private function readPdf(string $path, array $passes): array
    {
        if ($this->config->get('materyalph.compliance_ocr.driver', 'tesseract') !== 'tesseract') {
            return ['status' => 'UNAVAILABLE', 'confidence' => null, 'text' => ''];
        }
        $image = null;
        try {
            $text = $this->readProcessOutput(['pdftotext', '-f', '1', '-l', '1', '-layout', '-nopgbrk', $path, '-'], 3);
            if ($text !== null && trim($text) !== '' && mb_check_encoding($text, 'UTF-8')) {
                return ['status' => 'EXTRACTED', 'confidence' => null, 'text' => $text];
            }
            $image = tempnam(sys_get_temp_dir(), 'document-ocr-');
            if ($image === false) {
                return ['status' => 'UNAVAILABLE', 'confidence' => null, 'text' => ''];
            }
            // Capture the first-page image into the private temp file allocated by tempnam.
            $raster = $this->readProcessOutput(['pdftoppm', '-f', '1', '-l', '1', '-scale-to', '2000', '-singlefile', '-png', $path], 5, 16 * 1024 * 1024);
            if ($raster !== null && $raster !== '' && file_put_contents($image, $raster) === strlen($raster)) {
                return $this->read($image, 'image/png', $passes);
            }

            return ['status' => 'FAILED', 'confidence' => null, 'text' => ''];
        } catch (Throwable) {
            return ['status' => 'UNAVAILABLE', 'confidence' => null, 'text' => ''];
        } finally {
            if (is_string($image)) {
                @unlink($image);
            }
        }
    }

    private function recognize(string $imagePath, string $pageSegmentation, int $timeout): ?string
    {
        return $this->readProcessOutput([$this->binary(), $imagePath, 'stdout', '-l', 'eng', '--psm', $pageSegmentation, 'tsv'], $timeout, environment: ['OMP_THREAD_LIMIT' => '1']);
    }

    /**
     * @param  list<string>  $command
     * @param  array<string, string>  $environment
     */
    private function readProcessOutput(array $command, int $timeout, int $limit = self::MAX_OUTPUT_BYTES, array $environment = []): ?string
    {
        $bytes = 0;
        $result = $this->processes->newPendingProcess()->env($environment)
            ->timeout($timeout)
            ->run($command, static function (string $type, string $output) use (&$bytes, $limit): void {
                $bytes += strlen($output);
                if ($bytes > $limit) {
                    throw new RuntimeException('OCR output limit exceeded.');
                }
            });

        return ! $result->successful() || strlen($result->output()) > $limit ? null : $result->output();
    }

    private function binary(): string
    {
        return (string) $this->config->get('materyalph.compliance_ocr.binary', 'tesseract');
    }

    private function prepareImage(string $path, bool $contrast, float $top = 0): ?string
    {
        $dimensions = @getimagesize($path);
        if ($dimensions === false || $dimensions[0] < 1 || $dimensions[1] < 1 || $dimensions[0] * $dimensions[1] > ImageContentValidator::MAX_PIXELS) {
            throw new RuntimeException('OCR image dimensions are invalid.');
        }
        $sourceY = (int) floor($dimensions[1] * $top);
        $sourceHeight = $dimensions[1] - $sourceY;
        $longest = max($dimensions[0], $sourceHeight);
        $scale = min(2600, max(1600, $longest)) / $longest;
        $width = max(1, (int) round($dimensions[0] * $scale));
        $height = max(1, (int) round($sourceHeight * $scale));
        $memoryLimit = ini_parse_quantity((string) ini_get('memory_limit'));
        $imageBudget = ($dimensions[0] * $dimensions[1] + $width * $height) * 5 + 16_777_216;
        if ($memoryLimit > 0 && memory_get_usage(true) + $imageBudget > $memoryLimit) {
            // Let the bounded native process read the already validated image without another GD allocation.
            return null;
        }
        $source = @imagecreatefromstring((string) file_get_contents($path));
        if ($source === false) {
            throw new RuntimeException('OCR image could not be decoded.');
        }
        $prepared = null;
        $temporary = false;
        try {
            $prepared = imagecreatetruecolor($width + 24, $height + 24);
            imagefill($prepared, 0, 0, imagecolorallocate($prepared, 255, 255, 255));
            imagecopyresampled($prepared, $source, 12, 12, 0, $sourceY, $width, $height, imagesx($source), $sourceHeight);
            imagefilter($prepared, IMG_FILTER_GRAYSCALE);
            if ($contrast) {
                // Holographic ICC stickers and embossed PS marks read better with flattened glare.
                imagefilter($prepared, IMG_FILTER_CONTRAST, -40);
            }
            $temporary = tempnam(sys_get_temp_dir(), 'compliance-ocr-');
            if ($temporary === false || ! imagepng($prepared, $temporary)) {
                throw new RuntimeException('OCR temporary image is unavailable.');
            }

            return $temporary;
        } catch (Throwable $exception) {
            if ($temporary !== false) {
                @unlink($temporary);
            }
            throw $exception;
        } finally {
            imagedestroy($source);
            if ($prepared !== null) {
                imagedestroy($prepared);
            }
        }
    }

    /** @return array{string, ?float} */
    private function readTsv(string $tsv): array
    {
        $lines = [];
        $confidences = [];
        foreach (explode("\n", $tsv) as $row) {
            $columns = explode("\t", rtrim($row, "\r"), 12);
            if (count($columns) !== 12 || $columns[0] !== '5' || trim($columns[11]) === '' || ! is_numeric($columns[10])) {
                continue;
            }
            $confidence = (float) $columns[10];
            if ($confidence < 0 || $confidence > 100) {
                continue;
            }
            $line = implode(':', array_slice($columns, 1, 4));
            $lines[$line][] = trim($columns[11]);
            $confidences[] = $confidence / 100;
        }

        return [implode("\n", array_map(static fn (array $words): string => implode(' ', $words), $lines)), $confidences === [] ? null : round(array_sum($confidences) / count($confidences), 4)];
    }
}

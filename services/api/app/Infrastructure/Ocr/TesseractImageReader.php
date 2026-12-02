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

    private const MIN_VERIFICATION_CONFIDENCE = 0.50;

    private const MIN_VERIFICATION_WORD_CONFIDENCE = 35.0;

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
     * @param  callable(string): array<string, string>  $readableFields
     * @param  list<string>  $optionalFields
     * @return array{status: string, confidence: ?float, suggestions: array<string, string>}
     */
    public function readVerification(string $path, string $contentType, callable $readableFields, bool $passport = false, array $optionalFields = []): array
    {
        $failed = ['status' => 'FAILED', 'confidence' => null, 'suggestions' => []];
        if ($this->config->get('materyalph.compliance_ocr.driver', 'tesseract') !== 'tesseract' || ! $this->available()) {
            return ['status' => 'UNAVAILABLE', 'confidence' => null, 'suggestions' => []];
        }

        $raster = null;
        $deadline = microtime(true) + max(1, min(30, (int) $this->config->get('materyalph.compliance_ocr.timeout_seconds', 15)));
        try {
            if ($contentType === 'application/pdf') {
                $raster = tempnam(sys_get_temp_dir(), 'verification-page-');
                $page = $this->readProcessOutput(['pdftoppm', '-f', '1', '-l', '1', '-scale-to', '2200', '-singlefile', '-png', $path], min(5, $this->remaining($deadline)), 16 * 1024 * 1024);
                if (! is_string($raster) || $page === null || $page === '' || file_put_contents($raster, $page) !== strlen($page)) {
                    return $failed;
                }
                $path = $raster;
            } elseif (! in_array($contentType, ['image/jpeg', 'image/png'], true)) {
                return $failed;
            }
            $dimensions = @getimagesize($path);
            if ($dimensions === false || min($dimensions[0], $dimensions[1]) < 160 || max($dimensions[0], $dimensions[1]) < 400) {
                return $failed;
            }

            $first = $this->verificationPass($path, '11', 0, false, $deadline, $readableFields, $optionalFields);
            if ($first !== null) {
                return $first;
            }
            // Try alternate framing and segmentation before spending the remaining budget on orientation.
            $passes = [
                ['11', 0, true, true, 0.0],
                ['6', 0, true, true, 0.0],
                ['6', 0, true, false, 0.0],
            ];
            if ($raster !== null) {
                array_unshift($passes, ['11', 0, true, false, 0.0]);
            }
            if ($passport) {
                $passes[] = ['3', 0, false, false, 0.0];
                $passes[] = ['6', 0, false, true, 0.4];
                $passes[] = ['11', 0, true, true, 0.4];
            }
            $result = $this->verificationPasses($path, $passes, $deadline, $readableFields, $optionalFields);
            if ($result !== null) {
                return $result;
            }
            $orientation = $this->orientation($path, $deadline);
            $rotations = array_unique(array_filter([$orientation, 180, -90, 90]));
            $passes = [];
            foreach ($rotations as $angle) {
                $passes[] = ['11', $angle, true, true, 0.0];
            }
            // Give each orientation a pass before spending the rest of the deadline on segmentation.
            foreach ($rotations as $angle) {
                $passes[] = ['11', $angle, false, false, 0.0];
                $passes[] = ['6', $angle, true, true, 0.0];
            }

            return $this->verificationPasses($path, $passes, $deadline, $readableFields, $optionalFields) ?? $failed;
        } catch (Throwable) {
            return $failed;
        } finally {
            if (is_string($raster)) {
                @unlink($raster);
            }
        }
    }

    /**
     * @param  list<array{string, int, bool, bool, float}>  $passes
     * @param  callable(string): array<string, string>  $readableFields
     * @param  list<string>  $optionalFields
     * @return array{status: string, confidence: float, suggestions: array<string, string>}|null
     */
    private function verificationPasses(string $path, array $passes, float $deadline, callable $readableFields, array $optionalFields): ?array
    {
        foreach ($passes as [$mode, $angle, $enhanced, $straighten, $top]) {
            if ($this->remaining($deadline) === 0) {
                break;
            }
            $result = $this->verificationPass($path, $mode, $angle, $enhanced, $deadline, $readableFields, $optionalFields, straighten: $straighten, top: $top);
            if ($result !== null) {
                return $result;
            }
        }

        return null;
    }

    private function remaining(float $deadline): int
    {
        return max(0, (int) ceil($deadline - microtime(true)));
    }

    private function orientation(string $path, float $deadline): int
    {
        if ($this->remaining($deadline) < 3) {
            return 0;
        }
        try {
            $output = $this->readProcessOutput([$this->binary(), $path, 'stdout', '-l', 'osd', '--psm', '0'], 2, environment: ['OMP_THREAD_LIMIT' => '1']);
            if ($output !== null && preg_match('/^Rotate: (90|180|270)$/m', $output, $match)) {
                return match ((int) $match[1]) {
                    90 => -90,
                    180 => 180,
                    default => 90,
                };
            }
        } catch (Throwable) {
            // The fallback passes work without the optional orientation data.
        }

        return 0;
    }

    /**
     * @param  callable(string): array<string, string>  $readableFields
     * @param  list<string>  $optionalFields
     * @return array{status: string, confidence: float, suggestions: array<string, string>}|null
     */
    private function verificationPass(string $path, string $mode, int $angle, bool $enhanced, float $deadline, callable $readableFields, array $optionalFields, bool $straighten = false, float $top = 0): ?array
    {
        $prepared = null;
        try {
            $prepared = $this->prepareImage($path, $enhanced, $top, $angle, $enhanced, $straighten);
            $seconds = min(5, $this->remaining($deadline));
            if ($seconds === 0 || (($angle !== 0 || $top > 0) && $prepared === null)) {
                return null;
            }
            $output = $this->recognize($prepared ?? $path, $mode, $seconds);
            if ($output === null) {
                return null;
            }
            [$text, $confidence, $clearText] = $this->readTsv($output, preserveColumns: true);
            if ($confidence === null || $confidence < self::MIN_VERIFICATION_CONFIDENCE) {
                return null;
            }
            $suggestions = $readableFields($text);
            $reliable = $clearText === $text ? $suggestions : $readableFields($clearText);
            if ($suggestions === [] || $reliable === [] || array_diff_key(array_diff_assoc($suggestions, $reliable), array_flip($optionalFields)) !== []) {
                return null;
            }

            return ['status' => 'EXTRACTED', 'confidence' => $confidence, 'suggestions' => array_intersect_assoc($suggestions, $reliable)];
        } catch (Throwable) {
            return null;
        } finally {
            if ($prepared !== null) {
                @unlink($prepared);
            }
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

    private function prepareImage(string $path, bool $contrast, float $top = 0, int $angle = 0, bool $enhanced = false, bool $straighten = false): ?string
    {
        $dimensions = @getimagesize($path);
        if ($dimensions === false || $dimensions[0] < 1 || $dimensions[1] < 1 || $dimensions[0] * $dimensions[1] > ImageContentValidator::MAX_PIXELS) {
            throw new RuntimeException('OCR image dimensions are invalid.');
        }
        $sourceY = $straighten ? 0 : (int) floor($dimensions[1] * $top);
        $sourceHeight = $dimensions[1] - $sourceY;
        $longest = max($dimensions[0], $sourceHeight);
        $scale = min(2600, max(1600, $longest)) / $longest;
        $width = max(1, (int) round($dimensions[0] * $scale));
        $height = max(1, (int) round($sourceHeight * $scale));
        $memoryLimit = ini_parse_quantity((string) ini_get('memory_limit'));
        $imageBudget = ($dimensions[0] * $dimensions[1] + $width * $height * ($enhanced || $angle !== 0 || $straighten ? 4 : 1)) * 5 + 16_777_216;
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
            $prepared = imagecreatetruecolor($width + ($straighten ? 0 : 24), $height + ($straighten ? 0 : 24));
            imagefill($prepared, 0, 0, imagecolorallocate($prepared, 255, 255, 255));
            $padding = $straighten ? 0 : 12;
            imagecopyresampled($prepared, $source, $padding, $padding, 0, $sourceY, $width, $height, imagesx($source), $sourceHeight);
            unset($source);
            if ($straighten) {
                $normalized = $this->prepareVerificationPhoto($prepared, $angle, $top);
                if ($normalized === null) {
                    return null;
                }
                imagedestroy($prepared);
                $prepared = $normalized;
                [$width, $height] = [imagesx($prepared) - 24, imagesy($prepared) - 24];
            }
            imagefilter($prepared, IMG_FILTER_GRAYSCALE);
            if ($enhanced) {
                $region = imagecropauto($prepared, IMG_CROP_SIDES);
                if ($region !== false && imagesx($region) >= $width * 0.65 && imagesy($region) >= $height * 0.65) {
                    $bordered = imagecreatetruecolor(imagesx($region) + 24, imagesy($region) + 24);
                    imagefill($bordered, 0, 0, 0xFFFFFF);
                    imagecopy($bordered, $region, 12, 12, 0, 0, imagesx($region), imagesy($region));
                    imagedestroy($prepared);
                    $prepared = $bordered;
                }
                if ($region !== false) {
                    imagedestroy($region);
                }
                imagefilter($prepared, IMG_FILTER_SMOOTH, 4);
                imagefilter($prepared, IMG_FILTER_BRIGHTNESS, 8);
                imageconvolution($prepared, [[0, -1, 0], [-1, 6, -1], [0, -1, 0]], 2, 0);
            }
            if ($contrast) {
                // Holographic ICC stickers and embossed PS marks read better with flattened glare.
                imagefilter($prepared, IMG_FILTER_CONTRAST, -40);
            }
            if (! $straighten && $angle !== 0) {
                $rotated = imagerotate($prepared, $angle, 0xFFFFFF);
                if ($rotated === false) {
                    return null;
                }
                imagedestroy($prepared);
                $prepared = $rotated;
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
            if ($prepared !== null) {
                imagedestroy($prepared);
            }
        }
    }

    private function prepareVerificationPhoto(\GdImage $image, int $angle, float $top): ?\GdImage
    {
        $rotated = $angle === 0 ? null : imagerotate($image, $angle, 0xFFFFFF);
        if ($rotated === false) {
            return null;
        }
        $corrected = null;
        try {
            $corrected = VerificationPhoto::straighten($rotated ?? $image);
            $photo = $corrected ?? $rotated ?? $image;
            $width = imagesx($photo);
            $sourceY = (int) floor(imagesy($photo) * $top);
            $height = imagesy($photo) - $sourceY;
            $longest = max($width, $height);
            $scale = $longest < 1100 ? 1450 / $longest : 1.0;
            $scaledWidth = (int) round($width * $scale);
            $scaledHeight = (int) round($height * $scale);
            $normalized = imagecreatetruecolor($scaledWidth + 24, $scaledHeight + 24);
            imagefill($normalized, 0, 0, 0xFFFFFF);
            imagecopyresampled($normalized, $photo, 12, 12, 0, $sourceY, $scaledWidth, $scaledHeight, $width, $height);

            return $normalized;
        } finally {
            if ($corrected !== null) {
                imagedestroy($corrected);
            }
            if ($rotated !== null) {
                imagedestroy($rotated);
            }
        }
    }

    /** @return array{string, ?float, string} */
    private function readTsv(string $tsv, bool $preserveColumns = false): array
    {
        $lines = [];
        $clearLines = [];
        $confidences = [];
        $previousRight = [];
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
            if ($preserveColumns && isset($previousRight[$line]) && (int) $columns[6] - $previousRight[$line] > max(12, (int) $columns[9])) {
                $lines[$line][] = ' ';
                $clearLines[$line][] = ' ';
            }
            $word = trim($columns[11]);
            $lines[$line][] = $word;
            if ($preserveColumns) {
                // Keep the uncertain word's position so the parser cannot join the remaining fragments.
                $clearLines[$line][] = $confidence < self::MIN_VERIFICATION_WORD_CONFIDENCE ? '�' : $word;
            }
            $previousRight[$line] = (int) $columns[6] + (int) $columns[8];
            $confidences[] = $confidence / 100;
        }

        $joinLine = static fn (array $words): string => implode(' ', $words);

        return [implode("\n", array_map($joinLine, $lines)), $confidences === [] ? null : round(array_sum($confidences) / count($confidences), 4), implode("\n", array_map($joinLine, $clearLines))];
    }
}

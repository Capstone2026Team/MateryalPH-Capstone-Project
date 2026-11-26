<?php

declare(strict_types=1);

namespace App\Infrastructure\Compliance;

use App\Domain\Compliance\ComplianceTextExtractor;
use App\Domain\Compliance\MarkingTextParser;
use App\Infrastructure\Ocr\TesseractImageReader;

final class TesseractComplianceTextExtractor implements ComplianceTextExtractor
{
    public function __construct(private readonly TesseractImageReader $reader, private readonly MarkingTextParser $parser) {}

    public function provider(): string
    {
        return 'TESSERACT';
    }

    public function available(): bool
    {
        return $this->reader->available();
    }

    public function extract(string $path, string $contentType, ?string $markingType = null): array
    {
        $result = $this->reader->read($path, $contentType, [['11', false, 0.0], ['6', true, 0.0], ['6', false, 0.65], ['7', true, 0.84]]);
        $read = $this->parser->read($result['text'], $markingType);

        return ['status' => $result['status'] === 'EXTRACTED' && $read['suggestions'] === [] && $read['candidates'] === [] ? 'FAILED' : $result['status'],
            'confidence' => $read['suggestions'] === [] && $read['candidates'] === [] ? null : $result['confidence'],
            'suggestions' => $read['suggestions'], 'candidates' => $read['candidates']];
    }
}

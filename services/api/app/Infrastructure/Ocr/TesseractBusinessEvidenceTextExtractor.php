<?php

declare(strict_types=1);

namespace App\Infrastructure\Ocr;

use App\Domain\Vendors\BusinessEvidenceTextExtractor;
use App\Domain\Vendors\BusinessEvidenceTextParser;

final class TesseractBusinessEvidenceTextExtractor implements BusinessEvidenceTextExtractor
{
    public function __construct(private readonly TesseractImageReader $reader, private readonly BusinessEvidenceTextParser $parser) {}

    public function extract(string $path, string $contentType, string $requirement): array
    {
        $result = $this->reader->read($path, $contentType);
        $suggestions = $this->parser->parse($result['text'], $requirement);

        return ['status' => $result['status'] === 'EXTRACTED' && $suggestions === [] ? 'FAILED' : $result['status'],
            'confidence' => $result['confidence'], 'suggestions' => $suggestions];
    }
}

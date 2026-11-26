<?php

declare(strict_types=1);

namespace App\Infrastructure\Ocr;

use App\Domain\Vendors\IdentityTextExtractor;
use App\Domain\Vendors\IdentityTextParser;

final class TesseractIdentityTextExtractor implements IdentityTextExtractor
{
    public function __construct(private readonly TesseractImageReader $reader, private readonly IdentityTextParser $parser) {}

    public function extract(string $path, string $contentType, string $idType): array
    {
        $result = $this->reader->read($path, $contentType);
        $suggestions = $this->parser->parse($result['text'], $idType);

        return ['status' => $result['status'] === 'EXTRACTED' && $suggestions === [] ? 'FAILED' : $result['status'],
            'confidence' => $result['confidence'], 'suggestions' => $suggestions];
    }
}

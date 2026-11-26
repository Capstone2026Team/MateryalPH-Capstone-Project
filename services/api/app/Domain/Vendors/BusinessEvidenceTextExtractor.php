<?php

declare(strict_types=1);

namespace App\Domain\Vendors;

interface BusinessEvidenceTextExtractor
{
    /** @return array{status: string, confidence: ?float, suggestions: array<string, string>} */
    public function extract(string $path, string $contentType, string $requirement): array;
}

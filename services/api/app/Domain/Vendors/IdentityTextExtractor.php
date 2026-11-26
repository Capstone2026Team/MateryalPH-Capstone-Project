<?php

declare(strict_types=1);

namespace App\Domain\Vendors;

interface IdentityTextExtractor
{
    /** @return array{status: string, confidence: ?float, suggestions: array<string, string>} */
    public function extract(string $path, string $contentType, string $idType): array;
}

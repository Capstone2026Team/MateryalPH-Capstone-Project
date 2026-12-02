<?php

declare(strict_types=1);

namespace App\Infrastructure\Ocr;

use App\Domain\Vendors\IdentityTextExtractor;
use App\Domain\Vendors\IdentityTextParser;
use App\Domain\Vendors\VerificationDocumentDates;

final class TesseractIdentityTextExtractor implements IdentityTextExtractor
{
    public function __construct(private readonly TesseractImageReader $reader, private readonly IdentityTextParser $parser) {}

    public function extract(string $path, string $contentType, string $idType): array
    {
        return $this->reader->readVerification($path, $contentType, function (string $text) use ($idType): array {
            $fields = $this->parser->parse($text, $idType);

            return $this->parser->readable($text, $idType, $fields) ? $fields : [];
        }, passport: $idType === 'PASSPORT', optionalFields: VerificationDocumentDates::FIELDS);
    }
}

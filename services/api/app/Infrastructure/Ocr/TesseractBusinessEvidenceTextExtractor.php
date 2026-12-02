<?php

declare(strict_types=1);

namespace App\Infrastructure\Ocr;

use App\Domain\Vendors\BusinessEvidenceTextExtractor;
use App\Domain\Vendors\BusinessEvidenceTextParser;
use App\Domain\Vendors\VerificationDocumentDates;

final class TesseractBusinessEvidenceTextExtractor implements BusinessEvidenceTextExtractor
{
    public function __construct(private readonly TesseractImageReader $reader, private readonly BusinessEvidenceTextParser $parser) {}

    public function extract(string $path, string $contentType, string $requirement): array
    {
        return $this->reader->readVerification($path, $contentType, function (string $text) use ($requirement): array {
            $fields = $this->parser->parse($text, $requirement);

            return $this->parser->readable($text, $requirement, $fields) ? $fields : [];
        }, optionalFields: ['trade_name', 'bir_cor_reference', ...VerificationDocumentDates::FIELDS]);
    }
}

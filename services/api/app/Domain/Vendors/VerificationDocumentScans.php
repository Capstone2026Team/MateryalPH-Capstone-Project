<?php

declare(strict_types=1);

namespace App\Domain\Vendors;

use App\Domain\Identity\AuthenticationException;
use Illuminate\Support\Facades\Crypt;
use Illuminate\Support\Facades\DB;

/** Checks persisted OCR against the declared values while submission holds the organization lock. */
final class VerificationDocumentScans
{
    public function __construct(private readonly VendorAuthorityService $authority) {}

    /** @return array<string, string> */
    public function link(object $pending, object $organization, ?string $idType = null, ?string $backFileId = null): array
    {
        $kind = (string) $pending->requirement_key;
        $identity = in_array($kind, ['identity_evidence', 'representative_identity'], true);
        if (! $identity && ! in_array($kind, BusinessEvidenceTextParser::REQUIREMENTS, true)) {
            return [];
        }
        $query = DB::table($identity ? 'vendor_identity_extractions' : 'vendor_business_evidence_extractions')
            ->where('vendor_organization_id', $organization->id)->where('file_id', $pending->file_id);
        if ($identity) {
            $query->where('readability_checked', true)->where('id_type', $idType)->where('back_file_id', $backFileId);
        } else {
            $query->where('requirement_key', $kind);
        }
        $scan = $query->orderByDesc('id')->first();
        $read = $scan === null ? [] : json_decode(Crypt::decryptString($scan->suggestions_encrypted), true, flags: JSON_THROW_ON_ERROR);
        if ($scan === null || $scan->status !== 'EXTRACTED' || ! VerificationScanFields::complete($kind, $read)) {
            throw new AuthenticationException('VERIFICATION_DOCUMENT_UNREADABLE', 'A readable scan is required before submitting evidence.', 422,
                ['blockers' => [['key' => $kind, 'reason' => 'Scan the current document. Replace it with a clearer copy if the required details cannot be read.']]]);
        }

        $this->assertMatches($kind, $organization, $read);

        return [$identity ? 'identity_extraction_id' : 'business_extraction_id' => (string) $scan->id];
    }

    /** @param list<string> $replaced */
    public function checkRetained(object $organization, array $replaced): void
    {
        $documents = DB::table('vendor_documents as d')->join('vendor_document_versions as v', 'v.id', '=', 'd.current_version_id')
            ->leftJoin('vendor_identity_extractions as i', 'i.id', '=', 'v.identity_extraction_id')
            ->leftJoin('vendor_business_evidence_extractions as b', 'b.id', '=', 'v.business_extraction_id')
            ->where('d.vendor_organization_id', $organization->id)->whereNull('d.superseded_at')->whereNotIn('d.requirement_key', $replaced)
            ->whereIn('d.status', ['APPROVED', 'PENDING_VERIFICATION', 'SUBMITTED'])
            ->get(['d.requirement_key', 'i.suggestions_encrypted as identity_ocr', 'b.suggestions_encrypted as business_ocr']);
        foreach ($documents as $document) {
            $ciphertext = $document->identity_ocr ?? $document->business_ocr;
            if (is_string($ciphertext)) {
                $read = json_decode(Crypt::decryptString($ciphertext), true, flags: JSON_THROW_ON_ERROR);
                $this->assertMatches((string) $document->requirement_key, $organization, $read);
            }
        }
    }

    /** @param array<string, string> $read */
    private function assertMatches(string $kind, object $organization, array $read): void
    {
        $blockers = [];
        foreach ($this->declared($kind, $organization) as $field => [$value, $key]) {
            $source = $field === 'company_name' ? 'registered_name' : $field;
            if (isset($read[$source]) && ! VerificationScanFields::matches($source, $read[$source], (string) $value)) {
                $blockers[] = ['key' => $key, 'reason' => 'Match this field to the scan or upload a clearer copy for a new scan.'];
            }
        }
        if ($blockers !== []) {
            throw new AuthenticationException('VERIFICATION_DOCUMENT_MISMATCH', 'The entered details must match the uploaded evidence.', 422, ['blockers' => $blockers]);
        }

    }

    /** @return array<string, array{?string, string}> */
    private function declared(string $kind, object $organization): array
    {
        if ($kind === 'identity_evidence') {
            return [
                'surname' => [$organization->individual_registered_surname, 'legal_identity.surname'],
                'first_name' => [$organization->individual_registered_first_name, 'legal_identity.first_name'],
                'middle_name' => [$organization->individual_registered_middle_name, 'individual_middle_name'],
                'suffix' => [$organization->individual_registered_suffix, 'individual_suffix'],
                'id_number' => [$this->decrypt($organization->identity_id_number_encrypted), 'legal_identity.id_number'],
            ];
        }
        if ($kind === 'representative_identity') {
            $current = $this->authority->current((string) $organization->id);
            $details = $current === null ? [] : json_decode(Crypt::decryptString($current->details_encrypted), true, flags: JSON_THROW_ON_ERROR);

            return ['full_name' => [$details['full_name'] ?? null, 'representative.full_name'], 'id_number' => [$details['id_number'] ?? null, 'representative_id_number']];
        }
        if ($kind === 'bir_cor') {
            $tax = DB::table('vendor_tax_profiles as p')->join('vendor_tax_profile_versions as v', 'v.id', '=', 'p.current_version_id')
                ->where('p.vendor_organization_id', $organization->id)->first(['v.tin_encrypted', 'v.vat_category', 'v.bir_cor_reference']);

            return ['tin' => [$this->decrypt($tax->tin_encrypted ?? null), 'tin'], 'vat_category' => [$tax->vat_category ?? null, 'vat_category'],
                'bir_cor_reference' => [$tax->bir_cor_reference ?? null, 'bir_cor_reference']];
        }
        if ($kind === 'business_registration' && $organization->business_type !== 'SOLE_PROPRIETORSHIP') {
            // Both labels represent the registered organization name on this evidence.
            return ['registered_name' => [$organization->legal_business_name, 'legal_business_name'],
                'company_name' => [$organization->company_registered_name ?: $organization->registered_name, 'company_registered_name']];
        }

        return [];
    }

    private function decrypt(?string $value): ?string
    {
        return $value === null ? null : Crypt::decryptString($value);
    }
}

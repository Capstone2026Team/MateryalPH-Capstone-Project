<?php

declare(strict_types=1);

namespace App\Http\Requests\Vendor;

use App\Domain\Vendors\IdentityTextParser;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

final class VendorIdentityExtractionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->account_type === 'VENDOR';
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return ['id_type' => ['required', Rule::in(IdentityTextParser::ID_TYPES)]];
    }
}

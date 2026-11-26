<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class ChangeVendorXenditAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['provider_account_id' => ['required', 'string', 'regex:/^[A-Za-z0-9_-]{3,128}$/'],
            'lock_version' => ['required', 'integer', 'min:1'], 'confirmed' => ['required', 'boolean', 'accepted']];
    }
}

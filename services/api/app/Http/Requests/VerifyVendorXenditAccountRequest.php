<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

final class VerifyVendorXenditAccountRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /** @return array<string, list<string>> */
    public function rules(): array
    {
        return ['provider_account_id' => ['required', 'string', 'regex:/^[A-Za-z0-9_-]{3,128}$/']];
    }
}

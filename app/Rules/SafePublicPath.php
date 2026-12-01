<?php

namespace App\Rules;

use App\Services\ImageMetadataService;
use Closure;
use Illuminate\Contracts\Validation\ValidationRule;

/**
 * Ensures user-supplied public asset URLs/paths cannot contain directory traversal
 * (raw or URL-encoded), backslashes, null bytes, or private server filesystem paths.
 */
class SafePublicPath implements ValidationRule
{
    public function validate(string $attribute, mixed $value, Closure $fail): void
    {
        if (! is_string($value) || trim($value) === '') {
            return;
        }

        if (! ImageMetadataService::isSafePublicUrl($value)) {
            $fail('The path must be a safe public web URL (/images/..., /storage/..., /uploads/..., or https://...) and cannot contain directory traversal or server filesystem paths.');
        }
    }
}

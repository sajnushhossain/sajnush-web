<?php

namespace App\Http\Requests\Admin;

use App\Rules\SafeUploadFile;
use Illuminate\Foundation\Http\FormRequest;

class UpdateSiteSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'settings' => ['required', 'array'],
            'settings.*' => ['nullable'],
            'logo_file' => ['nullable', 'file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:5120', SafeUploadFile::image()],
        ];
    }
}

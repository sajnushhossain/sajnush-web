<?php

namespace App\Http\Requests\Admin;

use App\Rules\SafeUploadFile;
use Illuminate\Foundation\Http\FormRequest;

class ReplaceMediaFileRequest extends FormRequest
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
            'file' => ['required', 'file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:25600', 'dimensions:min_width=100,min_height=100', SafeUploadFile::image()],
        ];
    }
}

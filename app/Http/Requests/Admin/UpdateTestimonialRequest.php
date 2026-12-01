<?php

namespace App\Http\Requests\Admin;

use App\Rules\SafePublicPath;
use App\Rules\SafeUploadFile;
use Illuminate\Foundation\Http\FormRequest;

class UpdateTestimonialRequest extends FormRequest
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
            'author' => ['required', 'string', 'max:255'],
            'designation' => ['nullable', 'string', 'max:150'],
            'organization' => ['nullable', 'string', 'max:150'],
            'content' => ['required', 'string'],
            'avatar' => ['nullable', 'string', 'max:500', new SafePublicPath],
            'avatar_file' => ['nullable', 'file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:5120', SafeUploadFile::image()],
            'is_verified' => ['nullable', 'boolean'],
            'is_featured' => ['nullable', 'boolean'],
            'is_published' => ['nullable', 'boolean'],
        ];
    }
}

<?php

namespace App\Http\Requests\Admin;

use App\Rules\SafePublicPath;
use App\Rules\SafeUploadFile;
use Illuminate\Foundation\Http\FormRequest;

class StorePhotoCollectionRequest extends FormRequest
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
            'title' => ['required', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:100', 'unique:photo_collections,slug'],
            'description' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:500', new SafePublicPath],
            'cover_file' => ['nullable', 'file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:15360', SafeUploadFile::image()],
            'is_published' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer'],
        ];
    }
}

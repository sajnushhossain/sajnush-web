<?php

namespace App\Http\Requests\Admin;

use App\Rules\SafeUploadFile;
use App\Services\ImageMetadataService;
use Illuminate\Foundation\Http\FormRequest;

class StorePhotographRequest extends FormRequest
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
            'collection_slug' => ['nullable', 'string', 'max:100'],
            'collection_id' => ['nullable', 'exists:photo_collections,id'],
            'location' => ['nullable', 'string', 'max:255'],
            'category' => ['nullable', 'string', 'max:100'],
            'date' => ['nullable', 'string', 'max:50'],
            'camera' => ['nullable', 'string', 'max:100'],
            'lens' => ['nullable', 'string', 'max:100'],
            'focal_length' => ['nullable', 'string', 'max:50'],
            'aperture' => ['nullable', 'string', 'max:50'],
            'shutter_speed' => ['nullable', 'string', 'max:50'],
            'iso' => ['nullable', 'string', 'max:50'],
            'caption' => ['nullable', 'string'],
            'src' => ['nullable', 'string', 'max:500', function (string $attribute, mixed $value, \Closure $fail) {
                if (is_string($value) && $value !== '' && ! ImageMetadataService::isSafePublicUrl($value)) {
                    $fail('The image path must be a safe public web URL (/images/... or /storage/...) and cannot reference a server filesystem path.');
                }
            }],
            'image_file' => ['nullable', 'file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:20480', SafeUploadFile::image()],
            'image_files' => ['nullable', 'array'],
            'image_files.*' => ['file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:20480', SafeUploadFile::image()],
            'tags' => ['nullable'],
            'is_featured' => ['nullable', 'boolean'],
            'is_published' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer'],
        ];
    }
}

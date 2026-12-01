<?php

namespace App\Http\Requests\Admin;

use App\Rules\SafePublicPath;
use App\Rules\SafeUploadFile;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdatePhotoCollectionRequest extends FormRequest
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
        $collectionId = $this->route('collection');
        if ($collectionId instanceof Model) {
            $collectionId = $collectionId->getKey();
        }

        return [
            'title' => ['required', 'string', 'max:255'],
            'subtitle' => ['nullable', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:100', Rule::unique('photo_collections', 'slug')->ignore($collectionId)],
            'description' => ['nullable', 'string'],
            'cover_image' => ['nullable', 'string', 'max:500', new SafePublicPath],
            'cover_file' => ['nullable', 'file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:15360', SafeUploadFile::image()],
            'is_published' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer'],
        ];
    }
}

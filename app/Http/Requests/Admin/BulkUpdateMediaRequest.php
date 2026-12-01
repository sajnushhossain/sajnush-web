<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class BulkUpdateMediaRequest extends FormRequest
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
            'ids' => ['required', 'array', 'min:1'],
            'ids.*' => ['integer', 'exists:photographs,id'],
            'action' => ['required', 'string', 'in:assign_collection,add_tags,publish,unpublish,feature,unfeature'],
            'collection_slug' => ['required_if:action,assign_collection', 'nullable', 'string'],
            'tags' => ['required_if:action,add_tags', 'nullable'],
        ];
    }
}

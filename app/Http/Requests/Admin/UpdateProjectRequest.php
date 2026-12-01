<?php

namespace App\Http\Requests\Admin;

use App\Rules\SafePublicPath;
use App\Rules\SafeUploadFile;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateProjectRequest extends FormRequest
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
        $projectId = $this->route('id') ?? $this->route('project');
        if ($projectId instanceof Model) {
            $projectId = $projectId->getKey();
        }

        return [
            'title' => ['required', 'string', 'max:255'],
            'slug' => ['nullable', 'string', 'max:100', Rule::unique('projects', 'slug')->ignore($projectId)],
            'category' => ['required', 'string', 'max:100'],
            'role' => ['nullable', 'string', 'max:150'],
            'description' => ['required', 'string'],
            'objectives' => ['nullable', 'string', 'max:5000'],
            'case_study' => ['nullable', 'string'],
            'problem' => ['nullable', 'string'],
            'solution' => ['nullable', 'string'],
            'technologies' => ['nullable'],
            'client' => ['nullable', 'string', 'max:150'],
            'url' => ['nullable', 'url:http,https', 'max:255'],
            'github_url' => ['nullable', 'url:http,https', 'max:255'],
            'image' => ['nullable', 'string', 'max:500', new SafePublicPath],
            'image_file' => ['nullable', 'file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:15360', SafeUploadFile::image()],
            'screenshots' => ['nullable', 'array'],
            'screenshots.*' => ['file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:15360', SafeUploadFile::image()],
            'status' => ['nullable', 'string', 'in:active,completed,archived'],
            'is_featured' => ['nullable', 'boolean'],
            'is_published' => ['nullable', 'boolean'],
            'sort_order' => ['nullable', 'integer'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'title.required' => 'Please enter a project title.',
            'category.required' => 'Please specify a project category.',
            'description.required' => 'Please provide a concise project description.',
            'url.url' => 'Live project URL must start with http:// or https://.',
            'github_url.url' => 'GitHub repository URL must start with http:// or https://.',
            'image_file.max' => 'Cover image must not exceed 15 MB.',
            'screenshots.*.max' => 'Each gallery screenshot must not exceed 15 MB.',
        ];
    }
}

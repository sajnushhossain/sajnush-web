<?php

namespace App\Http\Requests\Admin;

use App\Rules\SafePublicPath;
use App\Rules\SafeUploadFile;
use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->isAdmin() ?? false;
    }

    protected function prepareForValidation(): void
    {
        $merge = [];
        if (! $this->filled('full_name') && $this->filled('author_name')) {
            $merge['full_name'] = $this->input('author_name');
        }
        if (! $this->filled('email') && $this->filled('contact_email')) {
            $merge['email'] = $this->input('contact_email');
        }
        if (! $this->filled('location') && $this->filled('location_city')) {
            $merge['location'] = $this->input('location_city');
        }
        if (! $this->filled('phone') && $this->filled('contact_phone')) {
            $merge['phone'] = $this->input('contact_phone');
        }
        if (! $this->filled('bio') && $this->filled('biography_excerpt')) {
            $merge['bio'] = $this->input('biography_excerpt');
        }
        if (! empty($merge)) {
            $this->merge($merge);
        }
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'full_name' => ['required', 'string', 'max:255'],
            'headline' => ['nullable', 'string', 'max:255'],
            'bio' => ['nullable', 'string'],
            'developer_intro' => ['nullable', 'string'],
            'photography_intro' => ['nullable', 'string'],
            'creative_philosophy' => ['nullable', 'string'],
            'brand_moniker' => ['nullable', 'string', 'max:100'],
            'published_experience' => ['nullable', 'string', 'max:255'],
            'portrait_image' => ['nullable', 'string', 'max:500', new SafePublicPath],
            'portrait_file' => ['nullable', 'file', 'extensions:jpeg,jpg,png,webp,avif', 'mimes:jpeg,jpg,png,webp,avif', 'max:15360', SafeUploadFile::image()],
            'resume_url' => ['nullable', 'string', 'max:500', new SafePublicPath],
            'resume_file' => ['nullable', 'file', 'extensions:pdf,doc,docx', 'mimes:pdf,doc,docx', 'max:10240', SafeUploadFile::document()],
            'location' => ['nullable', 'string', 'max:150'],
            'email' => ['required', 'email', 'max:255'],
            'phone' => ['nullable', 'string', 'max:50'],
            'is_available_for_hire' => ['nullable', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'full_name.required' => 'Full name is required for the portfolio profile.',
            'email.required' => 'A primary contact email address is required.',
            'email.email' => 'Please enter a valid contact email address.',
            'portrait_file.max' => 'Portrait image must not exceed 15 MB.',
            'resume_file.max' => 'Resume document must not exceed 10 MB.',
        ];
    }
}

<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpsertArticleRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Super Admin', 'Editor Konten']) ?? false;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:5', 'max:220'],
            'slug' => ['nullable', 'string', 'max:240'],
            'category' => ['required', 'string', 'max:120'],
            'author' => ['required', 'string', 'max:150'],
            'publishedAt' => ['required', 'date'],
            'readTimeMinutes' => ['nullable', 'integer', 'min:1', 'max:60'],
            'summary' => ['required', 'string', 'max:600'],
            'imageUrl' => ['required', 'string', 'max:500'],
            'sections' => ['required', 'array', 'min:1'],
            'status' => ['required', Rule::in(['published', 'draft'])],
        ];
    }
}

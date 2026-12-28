<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpsertTeamMemberRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Super Admin', 'Editor Konten']) ?? false;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:2', 'max:150'],
            'slug' => ['nullable', 'string', 'max:160'],
            'role' => ['required', 'string', 'max:150'],
            'specialization' => ['required', 'string', 'max:200'],
            'education' => ['nullable', 'string', 'max:200'],
            'experience' => ['nullable', 'string', 'max:2000'],
            'shortBio' => ['required', 'string', 'max:600'],
            'photoUrl' => ['nullable', 'string', 'max:500'],
            'isPlaceholder' => ['required', 'boolean'],
            'status' => ['required', Rule::in(['published', 'draft'])],
            'order' => ['nullable', 'integer', 'min:1'],
        ];
    }
}

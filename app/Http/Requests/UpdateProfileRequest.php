<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateProfileRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Super Admin', 'Editor Konten']) ?? false;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'max:150'],
            'tagline' => ['required', 'string', 'max:250'],
            'shortDescription' => ['required', 'string', 'max:1000'],
            'historyTitle' => ['required', 'string', 'max:200'],
            'historyContent' => ['required', 'string', 'max:10000'],
            'profileContent' => ['required', 'string', 'max:10000'],
            'vision' => ['required', 'string', 'max:1500'],
            'missions' => ['required', 'array', 'min:1'],
            'values' => ['required', 'array', 'min:1'],
            'communityCommitment' => ['required', 'string', 'max:5000'],
            'legalNote' => ['required', 'string', 'max:2000'],
        ];
    }
}

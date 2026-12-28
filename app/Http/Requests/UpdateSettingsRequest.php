<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateSettingsRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Super Admin']) ?? false;
    }

    public function rules(): array
    {
        return [
            'siteTitle' => ['required', 'string', 'max:160'],
            'metaDescription' => ['required', 'string', 'max:400'],
            'heroHeadline' => ['required', 'string', 'max:250'],
            'heroSubheadline' => ['required', 'string', 'max:500'],
            'ctaHeadline' => ['required', 'string', 'max:250'],
            'ctaDescription' => ['required', 'string', 'max:500'],
            'demoNoticeVisible' => ['required', 'boolean'],
            'laravelApiBaseUrl' => ['nullable', 'url', 'max:300'],
        ];
    }
}

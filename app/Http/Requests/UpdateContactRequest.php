<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class UpdateContactRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Super Admin', 'Editor Konten']) ?? false;
    }

    public function rules(): array
    {
        return [
            'address' => ['required', 'string', 'max:400'],
            'cityRegion' => ['required', 'string', 'max:150'],
            'whatsappNumber' => ['required', 'string', 'max:30'],
            'whatsappDisplay' => ['required', 'string', 'max:60'],
            'email' => ['required', 'email:rfc', 'max:150'],
            'operationalHours' => ['required', 'array', 'min:1'],
            'latitude' => ['required', 'numeric', 'between:-90,90'],
            'longitude' => ['required', 'numeric', 'between:-180,180'],
            'instagramUrl' => ['nullable', 'url', 'max:300'],
            'facebookUrl' => ['nullable', 'url', 'max:300'],
            'youtubeUrl' => ['nullable', 'url', 'max:300'],
        ];
    }
}

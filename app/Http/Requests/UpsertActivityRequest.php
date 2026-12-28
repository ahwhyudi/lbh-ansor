<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpsertActivityRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Super Admin', 'Editor Konten']) ?? false;
    }

    public function rules(): array
    {
        return [
            'title' => ['required', 'string', 'min:3', 'max:200'],
            'slug' => ['nullable', 'string', 'max:220'],
            'category' => [
                'required',
                Rule::in([
                    'Penyuluhan Hukum',
                    'Seminar dan Diskusi',
                    'Pendampingan Masyarakat',
                    'Kegiatan Sosial',
                    'Kegiatan Organisasi',
                ]),
            ],
            'date' => ['required', 'date'],
            'location' => ['required', 'string', 'max:200'],
            'shortDescription' => ['required', 'string', 'max:600'],
            'fullDescription' => ['required', 'string', 'max:6000'],
            'imageUrl' => ['required', 'string', 'max:500'],
            'status' => ['required', Rule::in(['published', 'draft'])],
        ];
    }
}

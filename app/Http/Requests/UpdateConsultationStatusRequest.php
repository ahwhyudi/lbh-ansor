<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateConsultationStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Super Admin', 'Petugas Konsultasi']) ?? false;
    }

    public function rules(): array
    {
        return [
            'status' => [
                'required',
                Rule::in(['Baru Masuk', 'Dalam Peninjauan', 'Dihubungi', 'Dijadwalkan', 'Selesai', 'Ditolak']),
            ],
            'internalNotes' => ['nullable', 'string', 'max:4000'],
            'logNote' => ['nullable', 'string', 'max:500'],
        ];
    }
}

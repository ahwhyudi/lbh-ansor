<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreConsultationRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $clean = static fn (?string $val): string => trim(strip_tags((string) $val));

        $this->merge([
            'fullName' => $clean($this->input('fullName')),
            'whatsapp' => preg_replace('/[\s\-()]/', '', $clean($this->input('whatsapp'))),
            'email' => strtolower($clean($this->input('email'))),
            'category' => $clean($this->input('category')),
            'subject' => $clean($this->input('subject')),
            'description' => $clean($this->input('description')),
            'privacyAccepted' => filter_var($this->input('privacyAccepted'), FILTER_VALIDATE_BOOLEAN),
        ]);
    }

    public function rules(): array
    {
        return [
            'fullName' => ['required', 'string', 'min:3', 'max:120'],
            'whatsapp' => ['required', 'regex:/^(\+62|62|0)8[1-9][0-9]{6,11}$/'],
            'email' => ['required', 'email:rfc', 'max:150'],
            'category' => ['required', 'string', 'min:2', 'max:120'],
            'subject' => ['required', 'string', 'min:5', 'max:200'],
            'description' => ['required', 'string', 'min:20', 'max:4000'],
            'privacyAccepted' => ['accepted'],
        ];
    }

    public function messages(): array
    {
        return [
            'fullName.min' => 'Nama lengkap minimal terdiri dari 3 karakter.',
            'whatsapp.regex' => 'Masukkan nomor WhatsApp Indonesia yang valid (contoh: 0812xxxxxxxx).',
            'email.email' => 'Masukkan alamat email yang valid.',
            'subject.min' => 'Subjek konsultasi minimal terdiri dari 5 karakter.',
            'description.min' => 'Jelaskan pokok permasalahan secara singkat (minimal 20 karakter).',
            'privacyAccepted.accepted' => 'Anda wajib menyetujui kebijakan privasi dan ketentuan kerahasiaan dasar.',
        ];
    }
}

<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpsertServiceRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->hasAnyRole(['Super Admin', 'Editor Konten']) ?? false;
    }

    public function rules(): array
    {
        return [
            'name' => ['required', 'string', 'min:3', 'max:150'],
            'slug' => ['nullable', 'string', 'max:160'],
            'category' => ['required', 'string', 'max:120'],
            'iconName' => ['nullable', 'string', 'max:50'],
            'shortDescription' => ['required', 'string', 'max:600'],
            'fullDescription' => ['required', 'string', 'max:6000'],
            'scope' => ['nullable', 'array'],
            'scope.*' => ['string', 'max:300'],
            'consultableIssues' => ['nullable', 'array'],
            'consultableIssues.*' => ['string', 'max:300'],
            'procedures' => ['nullable', 'array'],
            'procedures.*' => ['string', 'max:400'],
            'requiredDocuments' => ['nullable', 'array'],
            'requiredDocuments.*' => ['string', 'max:300'],
            'faqs' => ['nullable', 'array'],
            'isActive' => ['required', 'boolean'],
            'status' => ['required', Rule::in(['published', 'draft'])],
            'order' => ['nullable', 'integer', 'min:1'],
        ];
    }
}

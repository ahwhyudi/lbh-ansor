<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LegalService extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'category',
        'icon_name',
        'short_description',
        'full_description',
        'scope',
        'consultable_issues',
        'procedures',
        'required_documents',
        'faqs',
        'is_active',
        'status',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'scope' => 'array',
            'consultable_issues' => 'array',
            'procedures' => 'array',
            'required_documents' => 'array',
            'faqs' => 'array',
            'is_active' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}

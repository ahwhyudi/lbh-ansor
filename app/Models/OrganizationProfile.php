<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class OrganizationProfile extends Model
{
    protected $fillable = [
        'name',
        'tagline',
        'short_description',
        'history_title',
        'history_content',
        'profile_content',
        'vision',
        'missions',
        'values',
        'community_commitment',
        'legal_note',
    ];

    protected function casts(): array
    {
        return [
            'missions' => 'array',
            'values' => 'array',
        ];
    }
}

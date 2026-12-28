<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TeamMember extends Model
{
    protected $fillable = [
        'slug',
        'name',
        'role',
        'specialization',
        'education',
        'experience',
        'short_bio',
        'photo_url',
        'is_placeholder',
        'status',
        'sort_order',
    ];

    protected function casts(): array
    {
        return [
            'is_placeholder' => 'boolean',
            'sort_order' => 'integer',
        ];
    }
}

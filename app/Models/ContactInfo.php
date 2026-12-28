<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ContactInfo extends Model
{
    protected $fillable = [
        'address',
        'city_region',
        'whatsapp_number',
        'whatsapp_display',
        'email',
        'operational_hours',
        'latitude',
        'longitude',
        'instagram_url',
        'facebook_url',
        'youtube_url',
    ];

    protected function casts(): array
    {
        return [
            'operational_hours' => 'array',
            'latitude' => 'float',
            'longitude' => 'float',
        ];
    }
}

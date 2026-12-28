<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class WebsiteSetting extends Model
{
    protected $fillable = [
        'site_title',
        'meta_description',
        'hero_headline',
        'hero_subheadline',
        'cta_headline',
        'cta_description',
        'demo_notice_visible',
        'laravel_api_base_url',
    ];

    protected function casts(): array
    {
        return [
            'demo_notice_visible' => 'boolean',
        ];
    }
}

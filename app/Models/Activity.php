<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Activity extends Model
{
    protected $fillable = [
        'slug',
        'title',
        'category',
        'activity_date',
        'location',
        'short_description',
        'full_description',
        'image_url',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'activity_date' => 'date:Y-m-d',
        ];
    }
}

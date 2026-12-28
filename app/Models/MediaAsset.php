<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MediaAsset extends Model
{
    protected $fillable = [
        'title',
        'url',
        'category',
        'uploaded_at',
        'caption',
    ];

    protected function casts(): array
    {
        return [
            'uploaded_at' => 'date:Y-m-d',
        ];
    }
}

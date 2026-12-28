<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Article extends Model
{
    protected $fillable = [
        'article_category_id',
        'slug',
        'title',
        'category',
        'author',
        'published_at',
        'read_time_minutes',
        'summary',
        'image_url',
        'sections',
        'views',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'published_at' => 'date:Y-m-d',
            'sections' => 'array',
            'read_time_minutes' => 'integer',
            'views' => 'integer',
        ];
    }

    public function categoryModel(): BelongsTo
    {
        return $this->belongsTo(ArticleCategory::class, 'article_category_id');
    }
}

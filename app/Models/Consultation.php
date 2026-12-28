<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Consultation extends Model
{
    protected $fillable = [
        'registration_number',
        'full_name',
        'whatsapp',
        'email',
        'category',
        'subject',
        'description',
        'privacy_accepted',
        'submitted_at',
        'status',
        'internal_notes',
        'source_ip',
    ];

    protected $hidden = [
        'source_ip',
    ];

    protected function casts(): array
    {
        return [
            'privacy_accepted' => 'boolean',
            'submitted_at' => 'datetime',
        ];
    }

    public function history(): HasMany
    {
        return $this->hasMany(ConsultationStatusLog::class)->orderByDesc('updated_at');
    }
}

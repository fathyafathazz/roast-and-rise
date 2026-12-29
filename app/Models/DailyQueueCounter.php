<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DailyQueueCounter extends Model
{
    use HasFactory;

    protected $fillable = [
        'queue_date',
        'last_number',
    ];

    protected function casts(): array
    {
        return [
            'queue_date' => 'date',
            'last_number' => 'integer',
        ];
    }
}

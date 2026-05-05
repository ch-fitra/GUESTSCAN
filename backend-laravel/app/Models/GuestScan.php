<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class GuestScan extends Model
{
    use HasFactory;

    protected $fillable = [
        'guest_id',
        'scanned_at',
    ];

    public function guest()
    {
        return $this->belongsTo(Guest::class);
    }
}

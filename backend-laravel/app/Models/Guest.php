<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Guest extends Model
{
    use HasFactory;

    protected $fillable = [
        'guest_code',
        'name',
        'phone',
        'institution',
        'purpose',
        'qr_value',
    ];

    public function scans()
    {
        return $this->hasMany(GuestScan::class);
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Laravel\Sanctum\HasApiTokens;

class Guest extends Model
{
    use HasFactory, HasApiTokens;

    protected $fillable = [
        'guest_code',
        'name',
        'email',
        'password',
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

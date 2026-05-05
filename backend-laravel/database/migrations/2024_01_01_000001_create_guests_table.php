<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('guests', function (Blueprint $blueprint) {
            $blueprint->id();
            $blueprint->string('guest_code')->unique();
            $blueprint->string('name');
            $blueprint->string('phone');
            $blueprint->string('institution');
            $blueprint->text('purpose')->nullable();
            $blueprint->string('qr_value')->unique();
            $blueprint->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guests');
    }
};

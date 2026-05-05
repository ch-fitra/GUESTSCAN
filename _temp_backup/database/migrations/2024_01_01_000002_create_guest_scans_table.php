<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('guest_scans', function (Blueprint $blueprint) {
            $blueprint->id();
            $blueprint->foreignId('guest_id')->constrained()->onDelete('cascade');
            $blueprint->timestamp('scanned_at')->useCurrent();
            $blueprint->timestamps();

            $blueprint->unique('guest_id'); // Unique constraint as requested
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('guest_scans');
    }
};

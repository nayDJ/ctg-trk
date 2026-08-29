<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('officials', function (Blueprint $table) {
            // Lurah otomatis dari data Kelurahan: satu baris per kelurahan (unique, nullable aman)
            $table->foreignId('village_id')->nullable()->unique()->after('created_by')
                ->constrained('villages')->nullOnDelete();
        });
    }

    public function down(): void
    {
        Schema::table('officials', function (Blueprint $table) {
            $table->dropConstrainedForeignId('village_id');
        });
    }
};
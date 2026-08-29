<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('info_request_histories', function (Blueprint $table) {
            $table->id();
            $table->foreignId('info_request_id')->constrained()->cascadeOnDelete();
            $table->string('status', 20);
            $table->string('note', 2000)->nullable();
            $table->foreignId('admin_id')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamp('changed_at')->nullable();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('info_request_histories');
    }
};
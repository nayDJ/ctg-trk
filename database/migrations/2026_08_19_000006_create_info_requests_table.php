<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('info_requests', function (Blueprint $table) {
            $table->id();
            $table->string('ticket')->unique();
            $table->string('tracking_code', 6)->unique();
            $table->string('name');
            $table->string('email');
            $table->string('phone')->nullable();
            $table->string('request_type')->nullable();
            $table->text('details');
            $table->string('status', 20)->default('SUBMITTED');
            $table->timestamp('submitted_at')->nullable();
            $table->foreignId('handled_by')->nullable()->constrained('users')->nullOnDelete();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('info_requests');
    }
};
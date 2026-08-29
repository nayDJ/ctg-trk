<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('complaints', function (Blueprint $table) {
            $table->id();
            $table->string('ticket', 22)->unique();
            $table->string('tracking_code', 6)->unique();
            $table->foreignId('category_id')->constrained();
            $table->string('name', 120);
            $table->string('phone', 20)->nullable();
            $table->string('email', 120)->nullable();
            $table->string('address', 255)->nullable();
            $table->boolean('is_anonymous')->default(false);
            $table->string('title', 190);
            $table->text('description');
            $table->string('location', 255)->nullable();
            $table->string('status', 20)->default('SUBMITTED')->index();
            $table->timestamp('submitted_at');
            $table->timestamps();

            $table->index(['status', 'category_id']);
            $table->index('submitted_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('complaints');
    }
};

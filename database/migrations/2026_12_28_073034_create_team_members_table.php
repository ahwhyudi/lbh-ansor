<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('team_members', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('role');
            $table->string('specialization');
            $table->string('education');
            $table->longText('experience');
            $table->text('short_bio');
            $table->string('photo_url')->nullable();
            $table->boolean('is_placeholder')->default(true);
            $table->enum('status', ['published', 'draft'])->default('published');
            $table->unsignedInteger('sort_order')->default(1);
            $table->timestamps();

            $table->index(['status', 'sort_order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('team_members');
    }
};

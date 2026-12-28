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
        Schema::create('articles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('article_category_id')->nullable()->constrained('article_categories')->nullOnDelete();
            $table->string('slug')->unique();
            $table->string('title');
            $table->string('category');
            $table->string('author');
            $table->date('published_at');
            $table->unsignedSmallInteger('read_time_minutes')->default(4);
            $table->text('summary');
            $table->string('image_url');
            $table->json('sections');
            $table->unsignedInteger('views')->default(0);
            $table->enum('status', ['published', 'draft'])->default('draft');
            $table->timestamps();

            $table->index(['status', 'published_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('articles');
    }
};

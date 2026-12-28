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
        Schema::create('legal_services', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('name');
            $table->string('category');
            $table->string('icon_name')->default('Scale');
            $table->text('short_description');
            $table->longText('full_description');
            $table->json('scope');
            $table->json('consultable_issues');
            $table->json('procedures');
            $table->json('required_documents');
            $table->json('faqs');
            $table->boolean('is_active')->default(true);
            $table->enum('status', ['published', 'draft'])->default('published');
            $table->unsignedInteger('sort_order')->default(1);
            $table->timestamps();

            $table->index(['is_active', 'status', 'sort_order']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('legal_services');
    }
};

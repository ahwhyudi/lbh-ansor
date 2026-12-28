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
       Schema::create('website_settings', function (Blueprint $table) {
            $table->id();
            $table->string('site_title');
            $table->text('meta_description');
            $table->string('hero_headline');
            $table->text('hero_subheadline');
            $table->string('cta_headline');
            $table->text('cta_description');
            $table->boolean('demo_notice_visible')->default(true);
            $table->string('laravel_api_base_url')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('website_settings');
    }
};

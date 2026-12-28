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
        Schema::create('activities', function (Blueprint $table) {
            $table->id();
            $table->string('slug')->unique();
            $table->string('title');
            $table->enum('category', [
                'Penyuluhan Hukum',
                'Seminar dan Diskusi',
                'Pendampingan Masyarakat',
                'Kegiatan Sosial',
                'Kegiatan Organisasi',
            ]);
            $table->date('activity_date');
            $table->string('location');
            $table->text('short_description');
            $table->longText('full_description');
            $table->string('image_url');
            $table->enum('status', ['published', 'draft'])->default('published');
            $table->timestamps();

            $table->index(['status', 'activity_date']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('activities');
    }
};

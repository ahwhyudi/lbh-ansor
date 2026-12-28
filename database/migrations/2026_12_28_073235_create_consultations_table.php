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
         Schema::create('consultations', function (Blueprint $table) {
            $table->id();
            $table->string('registration_number')->unique();
            $table->string('full_name');
            $table->string('whatsapp', 30);
            $table->string('email');
            $table->string('category');
            $table->string('subject');
            $table->longText('description');
            $table->boolean('privacy_accepted')->default(true);
            $table->timestamp('submitted_at');
            $table->enum('status', [
                'Baru Masuk',
                'Dalam Peninjauan',
                'Dihubungi',
                'Dijadwalkan',
                'Selesai',
                'Ditolak',
            ])->default('Baru Masuk');
            $table->text('internal_notes')->nullable();
            $table->string('source_ip', 45)->nullable();
            $table->timestamps();

            $table->index(['status', 'submitted_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('consultations');
    }
};

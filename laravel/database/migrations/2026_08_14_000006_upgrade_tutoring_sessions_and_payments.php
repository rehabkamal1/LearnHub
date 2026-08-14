<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::disableForeignKeyConstraints();
        Schema::dropIfExists('tutoring_sessions');

        Schema::create('tutoring_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teacher_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('student_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('post_id')->nullable()->constrained('posts')->onDelete('set null');
            $table->foreignId('subject_id')->nullable()->constrained('subjects')->onDelete('set null');
            $table->string('subject_name')->nullable();
            $table->dateTime('scheduled_at');
            $table->integer('duration_minutes')->default(60);
            $table->decimal('price', 10, 2)->default(0.00);
            $table->enum('status', [
                'pending',
                'awaiting_payment',
                'confirmed',
                'in_progress',
                'completed',
                'cancelled',
                'no_show',
                'disputed'
            ])->default('awaiting_payment');
            $table->string('meeting_url')->nullable();
            $table->text('cancellation_reason')->nullable();
            $table->timestamp('cancelled_at')->nullable();
            $table->timestamps();

            // Index for fast double-booking conflict checks
            $table->index(['teacher_id', 'scheduled_at', 'status'], 'idx_teacher_schedule_status');
        });

        Schema::enableForeignKeyConstraints();
    }

    public function down(): void
    {
        Schema::dropIfExists('tutoring_sessions');
    }
};

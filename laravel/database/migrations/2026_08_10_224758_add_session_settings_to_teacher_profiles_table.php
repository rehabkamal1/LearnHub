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
        Schema::table('teacher_profiles', function (Blueprint $table) {
            $table->string('session_type')->default('both');
            $table->integer('session_duration_minutes')->default(60);
            $table->integer('max_group_students')->nullable();
            $table->text('available_days')->nullable();
            $table->string('available_time_from')->default('16:00');
            $table->string('available_time_to')->default('22:00');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('teacher_profiles', function (Blueprint $table) {
            $table->dropColumn([
                'session_type',
                'session_duration_minutes',
                'max_group_students',
                'available_days',
                'available_time_from',
                'available_time_to'
            ]);
        });
    }
};

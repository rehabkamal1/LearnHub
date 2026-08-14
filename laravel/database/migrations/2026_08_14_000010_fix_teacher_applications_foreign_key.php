<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('teacher_applications', function (Blueprint $table) {
            try {
                $table->dropForeign(['post_id']);
            } catch (\Exception $e) {
                // Constraint might already be removed or named differently
            }
        });
    }

    public function down(): void
    {
        // No-op for down
    }
};

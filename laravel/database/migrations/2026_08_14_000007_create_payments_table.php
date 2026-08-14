<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('tutoring_sessions')->onDelete('cascade');
            $table->foreignId('user_id')->constrained('users')->onDelete('cascade'); // Student or Parent paying
            $table->decimal('gross_amount', 10, 2);
            $table->decimal('platform_fee', 10, 2)->default(0.00); // e.g. 15%
            $table->decimal('teacher_amount', 10, 2);
            $table->string('payment_method')->default('card'); // card, wallet, cash
            $table->string('transaction_id')->nullable();
            $table->enum('status', [
                'unpaid',
                'pending',
                'paid',
                'failed',
                'refunded',
                'partially_refunded'
            ])->default('unpaid');
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};

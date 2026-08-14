<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'session_id',
        'user_id',
        'gross_amount',
        'platform_fee',
        'teacher_amount',
        'payment_method',
        'transaction_id',
        'status',
    ];

    protected $casts = [
        'gross_amount' => 'decimal:2',
        'platform_fee' => 'decimal:2',
        'teacher_amount' => 'decimal:2',
    ];

    public function session()
    {
        return $this->belongsTo(TutoringSession::class, 'session_id');
    }

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function earning()
    {
        return $this->hasOne(TeacherEarning::class, 'payment_id');
    }
}

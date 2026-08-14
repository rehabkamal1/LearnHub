<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TeacherEarning extends Model
{
    use HasFactory;

    protected $fillable = [
        'teacher_id',
        'session_id',
        'payment_id',
        'pending_amount',
        'available_amount',
        'status',
        'available_at',
    ];

    protected $casts = [
        'pending_amount' => 'decimal:2',
        'available_amount' => 'decimal:2',
        'available_at' => 'datetime',
    ];

    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function session()
    {
        return $this->belongsTo(TutoringSession::class, 'session_id');
    }

    public function payment()
    {
        return $this->belongsTo(Payment::class, 'payment_id');
    }
}

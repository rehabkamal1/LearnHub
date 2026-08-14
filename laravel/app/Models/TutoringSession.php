<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class TutoringSession extends Model
{
    use HasFactory;

    protected $table = 'tutoring_sessions';

    protected $fillable = [
        'teacher_id',
        'student_id',
        'post_id',
        'subject_id',
        'subject_name',
        'scheduled_at',
        'duration_minutes',
        'price',
        'status',
        'meeting_url',
        'cancellation_reason',
        'cancelled_at',
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
        'cancelled_at' => 'datetime',
        'duration_minutes' => 'integer',
        'price' => 'decimal:2',
    ];

    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function student()
    {
        return $this->belongsTo(User::class, 'student_id');
    }

    public function post()
    {
        return $this->belongsTo(Post::class, 'post_id');
    }

    public function subject()
    {
        return $this->belongsTo(Subject::class, 'subject_id');
    }

    public function payment()
    {
        return $this->hasOne(Payment::class, 'session_id');
    }

    public function earning()
    {
        return $this->hasOne(TeacherEarning::class, 'session_id');
    }
}

<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;
use App\Models\Post;

class Session extends Model
{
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
        'date',
        'duration',
        'paid',
        'payload'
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
}


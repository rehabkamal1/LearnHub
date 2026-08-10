<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;
use App\Models\TeacherProfile;

class Session extends Model
{
    protected $table = 'tutoring_sessions';

    protected $fillable = [
        'teacher_id', 'student_id', 'post_id',
        'date', 'duration', 'status', 'paid'
    ];

    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }

    public function student()
    {
        return $this->belongsTo(Student::class, 'student_id');
    }

    public function post()
    {
        return $this->belongsTo(StudentPost::class, 'post_id');
    }
}

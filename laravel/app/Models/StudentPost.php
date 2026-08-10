<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use App\Models\User;

class StudentPost extends Model
{
    protected $table = 'student_posts';

    protected $fillable = [
        'student_id', 'title', 'subject', 'education_level', 
        'location', 'budget', 'preferred_schedule', 'description', 
        'status', 'expires_at'
    ];

    public function student()
    {
        return $this->belongsTo(Student::class, 'student_id');
    }
}


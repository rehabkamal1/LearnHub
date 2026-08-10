<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class TeacherApplication extends Model
{
    protected $fillable = [
        'post_id', 'teacher_id', 'application_msg', 'status', 'proposed_rate'
    ];

    public function post()
    {
        return $this->belongsTo(StudentPost::class, 'post_id');
    }

    public function teacher()
    {
        return $this->belongsTo(User::class, 'teacher_id');
    }
}

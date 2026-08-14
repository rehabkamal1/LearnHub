<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Post extends Model
{
    protected $table = 'posts';

    protected $fillable = [
        'user_id',
        'post_type',
        'title',
        'subject_id',
        'education_level',
        'budget',
        'preferred_schedule',
        'description',
        'image_url',
        'likes_count',
        'comments_count',
        'status'
    ];

    public function user()
    {
        return $this->belongsTo(User::class, 'user_id');
    }

    public function subject()
    {
        return $this->belongsTo(Subject::class, 'subject_id');
    }

    public function likes()
    {
        return $this->hasMany(PostLike::class, 'post_id');
    }

    public function comments()
    {
        return $this->hasMany(PostComment::class, 'post_id');
    }

    public function savedBy()
    {
        return $this->hasMany(SavedPost::class, 'post_id');
    }

    public function proposals()
    {
        return $this->hasMany(TeacherApplication::class, 'post_id');
    }
}

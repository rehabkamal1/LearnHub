<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;
use App\Models\PostLike;
use App\Models\SavedPost;

class PostResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $currentUserId = $request->query('user_id') ?? $request->header('X-User-Id');
        
        $isLiked = false;
        $isSaved = false;

        if ($currentUserId) {
            $isLiked = PostLike::where('post_id', $this->id)->where('user_id', $currentUserId)->exists();
            $isSaved = SavedPost::where('post_id', $this->id)->where('user_id', $currentUserId)->exists();
        }

        $user = $this->user;
        $role = $user->role ?? 'student';
        $name = $user->name ?? 'مستخدم LearnHub';
        $bg = $role === 'teacher' ? '4f46e5' : '10b981';

        $preferredDays = [];
        if ($this->preferred_schedule) {
            $decoded = json_decode($this->preferred_schedule, true);
            $preferredDays = is_array($decoded) ? $decoded : [$this->preferred_schedule];
        }

        return [
            'id' => 'pst_' . $this->id,
            'rawId' => $this->id,
            'userId' => (string) $this->user_id,
            'authorName' => $name,
            'authorAvatar' => 'https://ui-avatars.com/api/?name=' . urlencode($name) . '&background=' . $bg . '&color=fff',
            'authorRole' => $role,
            'postType' => $this->post_type ?? 'student_request',
            'title' => $this->title,
            'subjectId' => $this->subject_id ? (string) $this->subject_id : null,
            'subjectName' => $this->subject->name ?? 'مادة عامة',
            'subjectIcon' => $this->subject->icon ?? '📖',
            'gradeLevel' => $this->education_level ?? 'جميع المراحل',
            'budget' => (float) ($this->budget ?? 0),
            'preferredDays' => $preferredDays,
            'description' => $this->description,
            'imageUrl' => $this->image_url,
            'likesCount' => (int) $this->likes_count,
            'commentsCount' => (int) $this->comments_count,
            'proposalsCount' => $this->proposals()->count(),
            'isLiked' => $isLiked,
            'isSaved' => $isSaved,
            'status' => $this->status ?? 'active',
            'createdAt' => $this->created_at ? $this->created_at->diffForHumans() : 'مؤخراً',
            'timestamp' => $this->created_at ? $this->created_at->toIso8601String() : now()->toIso8601String()
        ];
    }
}

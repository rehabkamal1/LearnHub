<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class CommentResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $user = $this->user;
        $name = $user->name ?? 'مستخدم';
        $role = $user->role ?? 'student';
        $bg = $role === 'teacher' ? '4f46e5' : '10b981';

        return [
            'id' => (string) $this->id,
            'postId' => 'pst_' . $this->post_id,
            'userId' => (string) $this->user_id,
            'authorName' => $name,
            'authorAvatar' => 'https://ui-avatars.com/api/?name=' . urlencode($name) . '&background=' . $bg . '&color=fff',
            'authorRole' => $role,
            'comment' => $this->comment,
            'status' => $this->status ?? 'active',
            'createdAt' => $this->created_at ? $this->created_at->diffForHumans() : 'مؤخراً'
        ];
    }
}

<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\PostComment;
use App\Http\Resources\CommentResource;
use Illuminate\Http\Request;

class PostCommentController extends Controller
{
    public function index($id)
    {
        $cleanPostId = preg_replace('/[^0-9]/', '', $id);
        $comments = PostComment::with('user')
            ->where('post_id', $cleanPostId)
            ->where('status', 'active')
            ->orderBy('created_at', 'asc')
            ->get();

        return CommentResource::collection($comments);
    }

    public function store(Request $request, $id)
    {
        $cleanPostId = preg_replace('/[^0-9]/', '', $id);
        $userId = $request->input('userId') ?? $request->header('X-User-Id');
        $cleanUserId = preg_replace('/[^0-9]/', '', $userId);
        $text = $request->input('comment');

        if (!$cleanUserId || !$text) {
            return response()->json(['success' => false, 'message' => 'بيانات التعليق غير كاملة'], 422);
        }

        $post = Post::find($cleanPostId);
        if (!$post) {
            return response()->json(['success' => false, 'message' => 'المنشور غير موجود'], 404);
        }

        $comment = PostComment::create([
            'post_id' => $cleanPostId,
            'user_id' => $cleanUserId,
            'comment' => $text,
            'status' => 'active'
        ]);

        $post->increment('comments_count');

        $comment->load('user');


        // Notification trigger for post author
        if ((string)$post->user_id !== (string)$cleanUserId) {
            try {
                $commenterName = $comment->user->name ?? 'مستخدم';
                $postTitle = \Illuminate\Support\Str::limit($post->title ?? 'طلب درس', 35);
                \App\Models\Notification::create([
                    'user_id' => $post->user_id,
                    'title' => 'تعليق جديد على طلبك 💬',
                    'message' => 'قام ' . $commenterName . ' بالتعليق على طلبك: "' . $postTitle . '"',
                    'type' => 'comment',
                    'link' => '/community',
                    'read' => false
                ]);
            } catch (\Exception $e) {}
        }

        return response()->json([
            'success' => true,
            'comment' => new CommentResource($comment)
        ]);
    }
}


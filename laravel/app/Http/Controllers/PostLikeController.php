<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\PostLike;
use Illuminate\Http\Request;

class PostLikeController extends Controller
{
    public function toggleLike(Request $request, $id)
    {
        $cleanPostId = preg_replace('/[^0-9]/', '', $id);
        $userId = $request->input('userId') ?? $request->header('X-User-Id');
        $cleanUserId = preg_replace('/[^0-9]/', '', $userId);

        if (!$cleanUserId) {
            return response()->json(['success' => false, 'message' => 'User ID is required'], 400);
        }

        $post = Post::find($cleanPostId);
        if (!$post) {
            return response()->json(['success' => false, 'message' => 'Post not found'], 404);
        }

        $existing = PostLike::where('post_id', $cleanPostId)->where('user_id', $cleanUserId)->first();

        if ($existing) {
            $existing->delete();
            $post->decrement('likes_count');
            $liked = false;
        } else {
            try {
                PostLike::create(['post_id' => $cleanPostId, 'user_id' => $cleanUserId]);
                $post->increment('likes_count');
                $liked = true;

                // Notification trigger for post author
                if ((string)$post->user_id !== (string)$cleanUserId) {
                    $liker = \App\Models\User::find($cleanUserId);
                    $likerName = $liker ? $liker->name : 'مستخدم';
                    $postTitle = \Illuminate\Support\Str::limit($post->title ?? 'طلب درس', 35);

                    \App\Models\Notification::create([
                        'user_id' => $post->user_id,
                        'title' => 'إعجاب جديد بطلبك ❤️',
                        'message' => 'أعجب ' . $likerName . ' بطلبك: "' . $postTitle . '"',
                        'type' => 'like',
                        'link' => '/community',
                        'read' => false
                    ]);
                }
            } catch (\Exception $e) {
                $liked = true;
            }
        }

        $post->refresh();


        return response()->json([
            'success' => true,
            'liked' => $liked,
            'likesCount' => (int) $post->likes_count
        ]);
    }
}

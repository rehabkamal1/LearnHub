<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\SavedPost;
use App\Http\Resources\PostResource;
use Illuminate\Http\Request;

class SavedPostController extends Controller
{
    public function index(Request $request)
    {
        $userId = $request->query('user_id') ?? $request->header('X-User-Id');
        $cleanUserId = preg_replace('/[^0-9]/', '', $userId);

        if (!$cleanUserId) {
            return response()->json([]);
        }

        $savedPostIds = SavedPost::where('user_id', $cleanUserId)->pluck('post_id');
        $posts = Post::with(['user', 'subject'])->whereIn('id', $savedPostIds)->orderBy('created_at', 'desc')->get();

        return PostResource::collection($posts);
    }

    public function toggleSave(Request $request, $id)
    {
        $cleanPostId = preg_replace('/[^0-9]/', '', $id);
        $userId = $request->input('userId') ?? $request->header('X-User-Id');
        $cleanUserId = preg_replace('/[^0-9]/', '', $userId);

        if (!$cleanUserId) {
            return response()->json(['success' => false, 'message' => 'User ID is required'], 400);
        }

        $existing = SavedPost::where('post_id', $cleanPostId)->where('user_id', $cleanUserId)->first();

        if ($existing) {
            $existing->delete();
            $saved = false;
        } else {
            try {
                SavedPost::create(['post_id' => $cleanPostId, 'user_id' => $cleanUserId]);
                $saved = true;
            } catch (\Exception $e) {
                $saved = true;
            }
        }

        return response()->json([
            'success' => true,
            'saved' => $saved
        ]);
    }
}

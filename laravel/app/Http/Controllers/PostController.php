<?php

namespace App\Http\Controllers;

use App\Models\Post;
use App\Models\SavedPost;
use App\Http\Resources\PostResource;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PostController extends Controller
{
    public function index(Request $request)
    {
        $query = Post::with(['user', 'subject'])->whereIn('status', ['active', 'closed']);

        // Search query filter
        if ($search = $request->query('search')) {
            $query->where(function($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                  ->orWhere('description', 'like', "%{$search}%");
            });
        }

        // Post Type filter
        if ($postType = $request->query('post_type')) {
            if ($postType !== 'all') {
                $query->where('post_type', $postType);
            }
        }

        // Subject filter
        if ($subjectId = $request->query('subject_id')) {
            $query->where('subject_id', $subjectId);
        }

        // Education Level filter
        if ($gradeLevel = $request->query('education_level')) {
            $query->where('education_level', $gradeLevel);
        }

        // User ID (My Posts) filter
        if ($userId = $request->query('user_id_only')) {
            $query->where('user_id', $userId);
        }

        // Saved Posts filter
        if ($savedUserId = $request->query('saved_by_user')) {
            $postIds = SavedPost::where('user_id', $savedUserId)->pluck('post_id');
            $query->whereIn('id', $postIds);
        }

        $query->orderBy('created_at', 'desc');

        $perPage = (int) ($request->query('per_page', 10));
        $posts = $query->paginate($perPage);

        return PostResource::collection($posts);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'userId' => 'nullable',
            'title' => 'nullable|string|max:255',
            'description' => 'nullable|string',
            'postType' => 'nullable|string',
            'subjectId' => 'nullable',
            'gradeLevel' => 'nullable|string',
            'budget' => 'nullable',
            'imageUrl' => 'nullable|string'
        ]);

        if ($validator->fails()) {
            return response()->json(['success' => false, 'errors' => $validator->errors()], 422);
        }

        $rawUserId = $request->input('userId') ?? $request->input('studentId');
        $cleanUserId = preg_replace('/[^0-9]/', '', (string)$rawUserId);
        if (!$cleanUserId) $cleanUserId = 1;

        $subjectId = $request->input('subjectId');
        if ($subjectId && is_string($subjectId)) {
            $subjectId = preg_replace('/[^0-9]/', '', $subjectId);
        }

        // If subject name is passed instead of ID, try finding subject
        if (!$subjectId && $request->input('title')) {
            $matchedSubject = \App\Models\Subject::where('name', 'LIKE', '%' . $request->input('title') . '%')->first();
            if ($matchedSubject) {
                $subjectId = $matchedSubject->id;
            }
        }

        $gradeLevel = $request->input('gradeLevel') ?? 'عام';
        $title = $request->input('title');
        if (!$title) {
            $typeStr = $request->input('postType') === 'teacher_post' ? 'منشور تعليمي' : 'طلب درس جديد';
            $title = $typeStr . ' - ' . $gradeLevel;
        }

        $description = trim((string)$request->input('description'));
        if (!$description) {
            $description = trim((string)$request->input('additionalDetails'));
        }
        if (!$description) {
            $description = "محتاج مدرس شرح وتدريب لـ " . $title . " (" . $gradeLevel . ").";
        }

        $rawBudget = $request->input('budget') ?? $request->input('budgetPerSession');
        $budget = is_numeric($rawBudget) ? (float)$rawBudget : null;

        $post = Post::create([
            'user_id' => $cleanUserId,
            'post_type' => $request->input('postType') ?? 'student_request',
            'title' => $title,
            'subject_id' => $subjectId ?: null,
            'education_level' => $gradeLevel,
            'budget' => $budget,
            'preferred_schedule' => is_array($request->input('preferredDays')) ? json_encode($request->input('preferredDays')) : $request->input('preferredDays'),
            'description' => $description,
            'image_url' => $request->input('imageUrl'),
            'status' => 'active'
        ]);

        $post->load(['user', 'subject']);


        // Notification trigger for teachers matching the post subject/specialization
        if ($post->post_type === 'student_request') {
            try {
                $subjectName = $post->subject ? $post->subject->name : ($request->input('subjectName') ?? 'المادة التخصصية');
                $studentName = $post->user ? $post->user->name : 'طالب';
                $gradeLevel = $post->education_level ?? 'المرحلة الدراسية';

                // Find matching teachers from User table with role = 'teacher'
                $teachers = \App\Models\User::where('role', 'teacher')->get();

                foreach ($teachers as $teacher) {
                    if ((string)$teacher->id !== (string)$cleanUserId) {
                        \App\Models\Notification::create([
                            'user_id' => $teacher->id,
                            'title' => 'طلب درس جديد يطابق تخصصك! 🎯',
                            'message' => 'قام الطالب ' . $studentName . ' بنشر طلب جديد في مادة ' . $subjectName . ' (' . $gradeLevel . '). يمكنك تقديم عرضك الآن!',
                            'type' => 'matching_post',
                            'link' => '/teacher/dashboard',
                            'read' => false
                        ]);
                    }
                }
            } catch (\Exception $e) {}
        }

        return response()->json(['success' => true, 'post' => new PostResource($post)]);
    }


    public function show($id)
    {
        $cleanId = preg_replace('/[^0-9]/', '', $id);
        $post = Post::with(['user', 'subject'])->find($cleanId);
        if (!$post) {
            return response()->json(['message' => 'Post not found'], 404);
        }
        return new PostResource($post);
    }

    public function destroy($id)
    {
        $cleanId = preg_replace('/[^0-9]/', '', $id);
        $post = Post::find($cleanId);
        if ($post) {
            $post->delete();
            return response()->json(['success' => true]);
        }
        return response()->json(['message' => 'Post not found'], 404);
    }
}

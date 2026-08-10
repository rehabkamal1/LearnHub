<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route as ApiRoute;
use App\Http\Controllers\AuthController;

use App\Models\TeacherProfile;
use App\Models\StudentPost;
use App\Models\Promotion;
use App\Models\User;

// Auth Endpoints
ApiRoute::post('/auth/register', [AuthController::class, 'apiRegister']);
ApiRoute::post('/auth/login', [AuthController::class, 'apiLogin']);

// Status Endpoint
ApiRoute::get('/status', function () {
    return response()->json([
        'status' => 'online',
        'framework' => 'Laravel 11',
        'database' => 'MySQL (LearnHub)',
        'timestamp' => now()->toIso8601String()
    ]);
});

// Teachers API - Dynamic database query
ApiRoute::get('/teachers', function () {
    try {
        $profiles = TeacherProfile::with('user')->get();
        if ($profiles->isNotEmpty()) {
            return response()->json($profiles->map(function ($t) {
                $subjects = is_string($t->subjects) ? (json_decode($t->subjects, true) ?? [$t->subjects]) : ($t->subjects ?? ['عام']);
                $availableDays = is_string($t->available_days) ? (json_decode($t->available_days, true) ?? [$t->available_days]) : ($t->available_days ?? ['السبت', 'الإثنين', 'الأربعاء']);
                return [
                    'id' => (string) $t->id,
                    'userId' => (string) $t->user_id,
                    'name' => $t->user->name ?? 'معلم LearnHub',
                    'email' => $t->user->email ?? '',
                    'avatar' => 'https://ui-avatars.com/api/?name=' . urlencode($t->user->name ?? 'Teacher') . '&background=4f46e5&color=fff',
                    'subjects' => $subjects,
                    'education' => $t->education_levels ?? 'مؤهل تربوي حاد',
                    'bio' => $t->bio ?? 'معلم متميز على منصة LearnHub',
                    'hourlyRate' => (float) ($t->hourly_rate ?? 150),
                    'sessionDurationMinutes' => (int) ($t->session_duration_minutes ?? 60),
                    'sessionType' => $t->session_type ?? 'both',
                    'maxGroupStudents' => $t->max_group_students ? (int) $t->max_group_students : null,
                    'rating' => (float) ($t->rating ?? 5.0),
                    'totalReviews' => (int) ($t->total_reviews ?? 0),
                    'isVerified' => (bool) $t->is_verified,
                    'location' => $t->location ?? 'القاهرة، مصر',
                    'availableDays' => $availableDays,
                    'availableTimeFrom' => $t->available_time_from ?? '16:00',
                    'availableTimeTo' => $t->available_time_to ?? '22:00'
                ];
            }));
        }
    } catch (\Exception $e) {
        // Fallback to registered teacher users if profile table query fails
    }

    // Fetch teachers registered in users table dynamically
    $users = User::where('role', 'teacher')->get();
    return response()->json($users->map(function ($u) {
        return [
            'id' => 'tch_' . $u->id,
            'userId' => (string) $u->id,
            'name' => $u->name,
            'email' => $u->email,
            'avatar' => 'https://ui-avatars.com/api/?name=' . urlencode($u->name) . '&background=4f46e5&color=fff',
            'subjects' => ['المادة المتخصصة'],
            'education' => 'مؤهل جامعي تربوي',
            'bio' => 'معلم معتمد ومسجل على منصة LearnHub.',
            'hourlyRate' => 150,
            'sessionDurationMinutes' => 60,
            'sessionType' => 'both',
            'rating' => 5.0,
            'totalReviews' => 0,
            'isVerified' => true,
            'location' => 'مصر',
            'availableDays' => ['السبت', 'الإثنين', 'الأربعاء'],
            'availableTimeFrom' => '16:00',
            'availableTimeTo' => '22:00'
        ];
    }));
});

ApiRoute::put('/teachers/{id}', function (Request $request, $id) {
    try {
        $cleanId = str_replace('tch_', '', $id);
        
        $profile = TeacherProfile::where('id', $cleanId)
            ->orWhere('user_id', $cleanId)
            ->first();
            
        if (!$profile) {
            $profile = TeacherProfile::create([
                'user_id' => $cleanId,
                'bio' => 'معلم معتمد ومسجل على منصة LearnHub.',
                'subjects' => json_encode(['الرياضيات']),
                'education_levels' => 'جميع المراحل الدراسية',
                'hourly_rate' => 150,
                'location' => 'مصر',
            ]);
        }
        
        $profile->update([
            'hourly_rate' => (float)$request->input('hourlyRate'),
            'session_type' => $request->input('sessionType'),
            'session_duration_minutes' => (int)$request->input('sessionDurationMinutes'),
            'max_group_students' => $request->input('maxGroupStudents') ? (int)$request->input('maxGroupStudents') : null,
            'available_days' => is_array($request->input('availableDays')) ? json_encode($request->input('availableDays')) : $request->input('availableDays'),
            'available_time_from' => $request->input('availableTimeFrom'),
            'available_time_to' => $request->input('availableTimeTo'),
        ]);

        return response()->json(['success' => true, 'profile' => $profile]);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
});

// Reviews API
ApiRoute::get('/reviews', function (Request $request) {
    try {
        $query = App\Models\Review::with(['student', 'teacher']);
        if ($request->query('teacherId')) {
            $teacherId = str_replace('tch_', '', $request->query('teacherId'));
            $query->where('teacher_id', $teacherId);
        }
        $reviews = $query->get();
        return response()->json($reviews->map(function ($rev) {
            return [
                'id' => (string) $rev->id,
                'sessionId' => (string) $rev->session_id,
                'studentId' => (string) $rev->student_id,
                'studentName' => $rev->student->name ?? 'طالب LearnHub',
                'studentAvatar' => 'https://ui-avatars.com/api/?name=' . urlencode($rev->student->name ?? 'Student') . '&background=10b981&color=fff',
                'teacherId' => 'tch_' . $rev->teacher_id,
                'rating' => (int) $rev->rating,
                'comment' => $rev->comment,
                'createdAt' => $rev->created_at ? $rev->created_at->diffForHumans() : 'مؤخراً'
            ];
        }));
    } catch (\Exception $e) {
        return response()->json([]);
    }
});

ApiRoute::post('/reviews', function (Request $request) {
    try {
        $validator = Validator::make($request->all(), [
            'sessionId' => 'required',
            'studentId' => 'required',
            'teacherId' => 'required',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'required|string|max:1000',
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'بيانات التقييم غير صالحة',
                'errors' => $validator->errors()
            ], 422);
        }

        $sessionId = $request->input('sessionId');
        $studentId = $request->input('studentId');
        $teacherId = str_replace('tch_', '', $request->input('teacherId'));

        $studentUser = App\Models\User::find($studentId);
        if (!$studentUser) {
            return response()->json(['success' => false, 'message' => 'لم يتم العثور على حساب الطالب'], 404);
        }

        // Create review
        $review = App\Models\Review::create([
            'session_id' => $sessionId,
            'student_id' => $studentId,
            'teacher_id' => $teacherId,
            'rating' => $request->input('rating'),
            'comment' => $request->input('comment')
        ]);

        return response()->json([
            'success' => true,
            'message' => 'تم إضافة التقييم بنجاح!',
            'review' => $review
        ]);
    } catch (\Exception $e) {
        return response()->json([
            'success' => false,
            'message' => 'حدث خطأ أثناء إضافة التقييم: ' . $e->getMessage()
        ], 500);
    }
});

// Student Posts API - Dynamic database query
ApiRoute::get('/posts', function () {
    try {
        $posts = StudentPost::with('student.user')->get();
        if ($posts->isNotEmpty()) {
            return response()->json($posts->map(function ($p) {
                $name = $p->student->user->name ?? 'طالب LearnHub';
                // count proposals
                $proposalsCount = App\Models\TeacherApplication::where('post_id', $p->id)->count();
                return [
                    'id' => 'pst_' . $p->id,
                    'studentId' => (string) ($p->student->user_id ?? ''),
                    'studentName' => $name,
                    'studentAvatar' => 'https://ui-avatars.com/api/?name=' . urlencode($name) . '&background=10b981&color=fff',
                    'subject' => $p->subject,
                    'gradeLevel' => $p->education_level,
                    'sessionType' => 'individual',
                    'budgetPerSession' => (float) $p->budget,
                    'sessionDurationMinutes' => 60,
                    'studentCount' => 1,
                    'preferredDays' => is_string($p->preferred_schedule) ? (json_decode($p->preferred_schedule, true) ?? [$p->preferred_schedule]) : ($p->preferred_schedule ?? ['السبت']),
                    'preferredTimeFrom' => '18:00',
                    'preferredTimeTo' => '20:00',
                    'additionalDetails' => $p->description,
                    'status' => $p->status ?? 'open',
                    'createdAt' => $p->created_at ? $p->created_at->diffForHumans() : 'مؤخراً',
                    'proposalsCount' => $proposalsCount
                ];
            }));
        }
    } catch (\Exception $e) {
        // Fallback
    }

    return response()->json([]);
});

ApiRoute::post('/posts', function (Request $request) {
    try {
        $userId = $request->input('studentId');
        $student = App\Models\Student::where('user_id', $userId)->first();
        if (!$student) {
            return response()->json(['success' => false, 'message' => 'لم يتم العثور على حساب الطالب'], 404);
        }
        $post = StudentPost::create([
            'student_id' => $student->id,
            'title' => $request->input('subject') . ' - حصة جديدة',
            'subject' => $request->input('subject'),
            'education_level' => $request->input('gradeLevel'),
            'location' => $request->input('location') ?? 'أونلاين',
            'budget' => (float) $request->input('budgetPerSession'),
            'preferred_schedule' => json_encode($request->input('preferredDays') ?? ['السبت']),
            'description' => $request->input('additionalDetails') ?? '',
            'status' => 'open'
        ]);
        return response()->json(['success' => true, 'post' => $post]);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
});

// Proposals API
ApiRoute::get('/proposals', function (Request $request) {
    try {
        $postId = str_replace('pst_', '', $request->query('postId'));
        $apps = App\Models\TeacherApplication::with('teacher')->where('post_id', $postId)->get();
        return response()->json($apps->map(function ($app) {
            return [
                'id' => (string) $app->id,
                'postId' => 'pst_' . $app->post_id,
                'teacherId' => (string) $app->teacher_id,
                'teacherName' => $app->teacher->name ?? 'معلم LearnHub',
                'teacherAvatar' => 'https://ui-avatars.com/api/?name=' . urlencode($app->teacher->name ?? 'Teacher') . '&background=4f46e5&color=fff',
                'price' => (float) $app->proposed_rate,
                'message' => $app->application_msg,
                'status' => $app->status,
                'createdAt' => $app->created_at ? $app->created_at->diffForHumans() : 'مؤخراً'
            ];
        }));
    } catch (\Exception $e) {
        return response()->json([]);
    }
});

ApiRoute::post('/proposals', function (Request $request) {
    try {
        $proposal = App\Models\TeacherApplication::create([
            'post_id' => str_replace('pst_', '', $request->input('postId')),
            'teacher_id' => $request->input('teacherId'),
            'application_msg' => $request->input('message') ?? 'أود تقديم العرض للحصة',
            'proposed_rate' => (float) ($request->input('price') ?? 150),
            'status' => 'pending'
        ]);
        return response()->json(['success' => true, 'proposal' => $proposal]);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
});

ApiRoute::post('/proposals/accept', function (Request $request) {
    try {
        $proposalId = $request->input('proposalId');
        $proposal = App\Models\TeacherApplication::find($proposalId);
        if ($proposal) {
            $proposal->update(['status' => 'accepted']);
            // Also close/match the post
            $post = StudentPost::find($proposal->post_id);
            if ($post) {
                $post->update(['status' => 'matched']);
            }
            return response()->json(['success' => true]);
        }
        return response()->json(['success' => false, 'message' => 'العرض غير موجود'], 404);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
});

// Sessions API
ApiRoute::get('/sessions', function () {
    try {
        $sessions = App\Models\Session::with(['student.user', 'teacher'])->get();
        return response()->json($sessions->map(function ($s) {
            $teacherName = $s->teacher->name ?? 'معلم LearnHub';
            $studentName = $s->student->user->name ?? 'طالب LearnHub';
            
            $hasReviewed = App\Models\Review::where('session_id', $s->id)
                ->where('student_id', $s->student->user_id ?? 0)
                ->exists();

            return [
                'id' => (string) $s->id,
                'studentId' => (string) ($s->student->user_id ?? ''),
                'studentName' => $studentName,
                'teacherId' => (string) $s->teacher_id,
                'teacherName' => $teacherName,
                'teacherAvatar' => 'https://ui-avatars.com/api/?name=' . urlencode($teacherName) . '&background=4f46e5&color=fff',
                'subject' => 'جلسة تعليمية',
                'scheduledAt' => $s->date,
                'durationMinutes' => (int) $s->duration,
                'price' => 150,
                'status' => $s->status,
                'meetingUrl' => $s->payload ? (json_decode($s->payload, true)['meeting_url'] ?? 'https://meet.google.com') : 'https://meet.google.com',
                'hasReviewed' => $hasReviewed
            ];
        }));
    } catch (\Exception $e) {
        return response()->json([]);
    }
});

ApiRoute::post('/sessions', function (Request $request) {
    try {
        $studentUser = $request->input('studentId');
        $student = App\Models\Student::where('user_id', $studentUser)->first();
        if (!$student) {
            return response()->json(['success' => false, 'message' => 'لم يتم العثور على حساب الطالب'], 404);
        }
        $session = App\Models\Session::create([
            'teacher_id' => $request->input('teacherId'),
            'student_id' => $student->id,
            'post_id' => $request->input('postId') ? str_replace('pst_', '', $request->input('postId')) : null,
            'date' => $request->input('scheduledAt') ?? now()->addDay()->toDateTimeString(),
            'duration' => (int) ($request->input('durationMinutes') ?? 60),
            'status' => 'upcoming',
            'paid' => false
        ]);
        return response()->json(['success' => true, 'session' => $session]);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
});

// Ads API - Dynamic database query
ApiRoute::get('/ads', function () {
    try {
        $ads = Promotion::where('is_active', true)->get();
        if ($ads->isNotEmpty()) {
            return response()->json($ads->map(function ($ad) {
                return [
                    'id' => 'ad_' . $ad->id,
                    'title' => $ad->title,
                    'description' => $ad->description,
                    'imageUrl' => $ad->image_url,
                    'targetLink' => $ad->target_link ?? '/teachers',
                    'isActive' => (bool) $ad->is_active,
                    'badgeText' => $ad->badge_text ?? 'عرض مميز'
                ];
            }));
        }
    } catch (\Exception $e) {
        // Fallback
    }

    return response()->json([]);
});



<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route as ApiRoute;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\SubjectController;
use App\Http\Controllers\PostController;
use App\Http\Controllers\PostLikeController;
use App\Http\Controllers\PostCommentController;
use App\Http\Controllers\SavedPostController;
use App\Http\Controllers\BookingController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\EarningsController;
use App\Http\Controllers\ParentController;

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

// Production Booking & Availability Endpoints
ApiRoute::post('/bookings/check-availability', [BookingController::class, 'checkAvailability']);
ApiRoute::get('/bookings', [BookingController::class, 'index']);
ApiRoute::post('/bookings', [BookingController::class, 'store']);
ApiRoute::post('/bookings/accept-proposal', [BookingController::class, 'acceptProposal']);
ApiRoute::post('/bookings/{id}/cancel', [BookingController::class, 'cancelBooking']);
ApiRoute::post('/bookings/{id}/complete', [BookingController::class, 'completeSession']);

// Production Payment & Wallet Endpoints
ApiRoute::post('/payments/checkout', [PaymentController::class, 'checkout']);
ApiRoute::get('/earnings/wallet', [EarningsController::class, 'getWallet']);

// Parent Child Management Endpoints
ApiRoute::get('/parent/children', [ParentController::class, 'getChildren']);
ApiRoute::post('/parent/children', [ParentController::class, 'addChild']);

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

// Single Teacher Profile Endpoint
ApiRoute::get('/teachers/{id}', function ($id) {
    try {
        $cleanId = str_replace('tch_', '', $id);
        $profile = TeacherProfile::with('user')
            ->where('id', $cleanId)
            ->orWhere('user_id', $cleanId)
            ->first();

        if ($profile) {
            $subjects = is_string($profile->subjects) ? (json_decode($profile->subjects, true) ?? [$profile->subjects]) : ($profile->subjects ?? ['عام']);
            $availableDays = is_string($profile->available_days) ? (json_decode($profile->available_days, true) ?? [$profile->available_days]) : ($profile->available_days ?? ['السبت', 'الإثنين', 'الأربعاء']);
            return response()->json([
                'id' => (string) $profile->id,
                'userId' => (string) $profile->user_id,
                'name' => $profile->user->name ?? 'معلم LearnHub',
                'email' => $profile->user->email ?? '',
                'avatar' => 'https://ui-avatars.com/api/?name=' . urlencode($profile->user->name ?? 'Teacher') . '&background=4f46e5&color=fff',
                'subjects' => $subjects,
                'education' => $profile->education_levels ?? 'مؤهل تربوي حاد',
                'bio' => $profile->bio ?? 'معلم متميز على منصة LearnHub',
                'hourlyRate' => (float) ($profile->hourly_rate ?? 150),
                'sessionDurationMinutes' => (int) ($profile->session_duration_minutes ?? 60),
                'sessionType' => $profile->session_type ?? 'both',
                'maxGroupStudents' => $profile->max_group_students ? (int) $profile->max_group_students : null,
                'rating' => (float) ($profile->rating ?? 5.0),
                'totalReviews' => (int) ($profile->total_reviews ?? 0),
                'isVerified' => (bool) $profile->is_verified,
                'location' => $profile->location ?? 'القاهرة، مصر',
                'availableDays' => $availableDays,
                'availableTimeFrom' => $profile->available_time_from ?? '16:00',
                'availableTimeTo' => $profile->available_time_to ?? '22:00'
            ]);
        }
    } catch (\Exception $e) {}

    $user = User::find(str_replace('tch_', '', $id));
    if ($user) {
        return response()->json([
            'id' => 'tch_' . $user->id,
            'userId' => (string) $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'avatar' => 'https://ui-avatars.com/api/?name=' . urlencode($user->name) . '&background=4f46e5&color=fff',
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
        ]);
    }

    return response()->json(['message' => 'Not found'], 404);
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
        
        $subjects = $request->input('subjects');
        $availableDays = $request->input('availableDays');
        
        $updateData = [];
        if ($request->has('hourlyRate')) $updateData['hourly_rate'] = (float)$request->input('hourlyRate');
        if ($request->has('sessionType')) $updateData['session_type'] = $request->input('sessionType');
        if ($request->has('sessionDurationMinutes')) $updateData['session_duration_minutes'] = (int)$request->input('sessionDurationMinutes');
        if ($request->has('maxGroupStudents')) $updateData['max_group_students'] = $request->input('maxGroupStudents') ? (int)$request->input('maxGroupStudents') : null;
        if ($request->has('availableDays')) $updateData['available_days'] = is_array($availableDays) ? json_encode($availableDays) : $availableDays;
        if ($request->has('availableTimeFrom')) $updateData['available_time_from'] = $request->input('availableTimeFrom');
        if ($request->has('availableTimeTo')) $updateData['available_time_to'] = $request->input('availableTimeTo');
        if ($request->has('bio')) $updateData['bio'] = $request->input('bio');
        if ($request->has('education')) $updateData['education_levels'] = $request->input('education');
        if ($request->has('location')) $updateData['location'] = $request->input('location');
        if ($request->has('subjects')) $updateData['subjects'] = is_array($subjects) ? json_encode($subjects) : $subjects;

        $profile->update($updateData);

        if ($request->has('name')) {
            $user = User::find($profile->user_id);
            if ($user) {
                $user->update(['name' => $request->input('name')]);
            }
        }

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

// Subjects API
ApiRoute::get('/subjects', [SubjectController::class, 'index']);

// Community Posts API
ApiRoute::get('/posts', [PostController::class, 'index']);
ApiRoute::post('/posts', [PostController::class, 'store']);
ApiRoute::get('/posts/{id}', [PostController::class, 'show']);
ApiRoute::delete('/posts/{id}', [PostController::class, 'destroy']);

// Post Interactions API (Likes, Comments, Bookmarks)
ApiRoute::post('/posts/{id}/like', [PostLikeController::class, 'toggleLike']);
ApiRoute::get('/posts/{id}/comments', [PostCommentController::class, 'index']);
ApiRoute::post('/posts/{id}/comments', [PostCommentController::class, 'store']);
ApiRoute::post('/posts/{id}/save', [SavedPostController::class, 'toggleSave']);
ApiRoute::get('/saved-posts', [SavedPostController::class, 'index']);

// Proposals API
ApiRoute::get('/proposals', function (Request $request) {
    try {
        $query = App\Models\TeacherApplication::with(['teacher', 'post.user', 'post.subject']);
        if ($request->query('postId')) {
            $postId = str_replace('pst_', '', $request->query('postId'));
            $query->where('post_id', $postId);
        }
        if ($request->query('teacherId')) {
            $teacherId = str_replace('tch_', '', $request->query('teacherId'));
            $teacherIdClean = preg_replace('/[^0-9]/', '', $teacherId);
            $query->where('teacher_id', $teacherIdClean ?: $teacherId);
        }
        $apps = $query->get();
        return response()->json($apps->map(function ($app) {
            $post = $app->post;
            $subjectName = ($post && $post->subject) ? $post->subject->name : ($post->title ?? 'حصص تعليمية');
            $studentName = ($post && $post->user) ? $post->user->name : 'طالب LearnHub';
            $teacherName = $app->teacher->name ?? 'معلم LearnHub';

            return [
                'id' => (string) $app->id,
                'postId' => 'pst_' . $app->post_id,
                'postSubject' => $subjectName,
                'postGrade' => $post->education_level ?? 'المرحلة الدراسية',
                'studentName' => $studentName,
                'teacherId' => (string) $app->teacher_id,
                'teacherName' => $teacherName,
                'teacherAvatar' => 'https://ui-avatars.com/api/?name=' . urlencode($teacherName) . '&background=4f46e5&color=fff',
                'price' => (float) $app->proposed_rate,
                'message' => $app->application_msg,
                'status' => $app->status ?? 'pending',
                'createdAt' => $app->created_at ? $app->created_at->diffForHumans() : 'مؤخراً'
            ];
        }));
    } catch (\Exception $e) {
        return response()->json([]);
    }
});

ApiRoute::post('/proposals', function (Request $request) {
    try {
        $teacherId = preg_replace('/[^0-9]/', '', (string)$request->input('teacherId'));
        if (!$teacherId) $teacherId = 1;

        $postId = str_replace('pst_', '', $request->input('postId'));
        $post = App\Models\Post::find($postId);

        // Check if teacher has an active session conflict at the post's schedule
        if ($post && (!empty($post->preferred_schedule) || !empty($post->description))) {
            $scheduleText = !empty($post->preferred_schedule) ? (is_array($post->preferred_schedule) ? implode(',', $post->preferred_schedule) : $post->preferred_schedule) : $post->description;
            $scheduledAtObj = null;

            if (mb_strpos($scheduleText, 'الجمعة') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::FRIDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'السبت') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::SATURDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'الأحد') !== false || mb_strpos($scheduleText, 'الاحد') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::SUNDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'الإثنين') !== false || mb_strpos($scheduleText, 'الاثنين') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::MONDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'الثلاثاء') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::TUESDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'الأربعاء') !== false || mb_strpos($scheduleText, 'الاربعاء') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::WEDNESDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'الخميس') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::THURSDAY)->setTime(18, 0);
            }

            if ($scheduledAtObj) {
                $conflictSession = App\Models\Session::where('teacher_id', $teacherId)
                    ->whereIn('status', ['awaiting_payment', 'confirmed', 'in_progress'])
                    ->where('scheduled_at', $scheduledAtObj->toDateTimeString())
                    ->first();

                if ($conflictSession) {
                    return response()->json([
                        'success' => false,
                        'message' => 'عذراً، لديك بالفعل حصة مسجلة في جدولك بنفس موعد هذا الطلب (' . $scheduledAtObj->format('Y-m-d') . '). لا يمكنك تقديم عرض يسبب تعارضاً.'
                    ], 422);
                }
            }
        }

        $proposal = App\Models\TeacherApplication::create([
            'post_id' => $postId,
            'teacher_id' => $teacherId,
            'application_msg' => $request->input('message') ?? 'أود تقديم العرض للحصة',
            'proposed_rate' => (float) ($request->input('price') ?? 150),
            'status' => 'pending'
        ]);

        // Trigger notification to the student owner of the post
        try {
            if ($post && $post->user_id) {
                $teacherUser = App\Models\User::find($teacherId);
                $teacherName = $teacherUser ? $teacherUser->name : 'المعلم';
                \App\Models\Notification::create([
                    'user_id' => $post->user_id,
                    'title' => 'عرض جديد على طلبك 📩',
                    'message' => 'قدم أ. ' . $teacherName . ' عرضاً بقيمة ' . $proposal->proposed_rate . ' ج.م على طلبك: "' . \Illuminate\Support\Str::limit($post->title, 35) . '".',
                    'type' => 'proposal',
                    'link' => '/student/posts',
                    'read' => false
                ]);
            }
        } catch (\Exception $e) {}

        return response()->json(['success' => true, 'proposal' => $proposal]);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
});

ApiRoute::post('/proposals/accept', function (Request $request) {
    try {
        $proposalId = $request->input('proposalId');
        $proposalIdClean = preg_replace('/[^0-9]/', '', (string)$proposalId);
        
        $proposal = App\Models\TeacherApplication::find($proposalIdClean ?: $proposalId);
        if ($proposal) {
            $proposal->update(['status' => 'accepted']);
            
            $post = App\Models\Post::find($proposal->post_id);
            if ($post) {
                $post->update(['status' => 'closed']);
            }

            $studentUserId = $post ? $post->user_id : 1;
            if (!$studentUserId) $studentUserId = 1;

            $scheduleText = ($post && !empty($post->preferred_schedule)) ? $post->preferred_schedule : ($post->description ?? '');
            $scheduledAtObj = now()->addDays(1)->setTime(18, 0);

            if (mb_strpos($scheduleText, 'الجمعة') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::FRIDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'السبت') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::SATURDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'الأحد') !== false || mb_strpos($scheduleText, 'الاحد') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::SUNDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'الإثنين') !== false || mb_strpos($scheduleText, 'الاثنين') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::MONDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'الثلاثاء') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::TUESDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'الأربعاء') !== false || mb_strpos($scheduleText, 'الاربعاء') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::WEDNESDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduleText, 'الخميس') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::THURSDAY)->setTime(18, 0);
            }

            $scheduledAt = $scheduledAtObj->toDateTimeString();
            $price = (float) ($proposal->proposed_rate ?? 150);
            $subjectName = ($post && $post->subject) ? $post->subject->name : ($post->title ?? 'جلسة تعليمية');

            // Create Tutoring Session automatically
            $session = App\Models\Session::create([
                'teacher_id' => $proposal->teacher_id,
                'student_id' => $studentUserId,
                'post_id' => $proposal->post_id,
                'subject_name' => $subjectName,
                'scheduled_at' => $scheduledAt,
                'duration_minutes' => 60,
                'price' => $price,
                'status' => 'awaiting_payment',
                'meeting_url' => 'https://meet.google.com/learnhub-session-' . $proposal->id
            ]);

            // Trigger notification to the teacher
            try {
                $studentUser = App\Models\User::find($studentUserId);
                $studentName = $studentUser ? $studentUser->name : 'طالب';
                \App\Models\Notification::create([
                    'user_id' => $proposal->teacher_id,
                    'title' => 'تم قبول عرضك بنجاح! 🎉',
                    'message' => 'قام الطالب ' . $studentName . ' بقبول عرضك بمبلغ ' . $price . ' ج.م. تم إنشاء سيشن جديدة بانتظار السداد.',
                    'type' => 'session',
                    'link' => '/teacher/sessions',
                    'read' => false
                ]);
            } catch (\Exception $e) {}

            return response()->json(['success' => true, 'session' => $session]);
        }
        return response()->json(['success' => false, 'message' => 'العرض غير موجود'], 404);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
});

// Sessions API
ApiRoute::get('/sessions', function () {
    try {
        // Auto-create session for any accepted proposal missing a session
        $acceptedProposals = App\Models\TeacherApplication::where('status', 'accepted')->get();
        foreach ($acceptedProposals as $prop) {
            $exists = App\Models\Session::where('teacher_id', $prop->teacher_id)
                ->where('post_id', $prop->post_id)
                ->exists();
            if (!$exists) {
                $post = App\Models\Post::find($prop->post_id);
                $studentUserId = $post ? $post->user_id : 1;
                $scheduleText = ($post && !empty($post->preferred_schedule)) ? $post->preferred_schedule : ($post->description ?? '');
                $scheduledAtObj = now()->addDays(1)->setTime(18, 0);

                if (mb_strpos($scheduleText, 'الجمعة') !== false) {
                    $scheduledAtObj = now()->next(\Carbon\Carbon::FRIDAY)->setTime(18, 0);
                } elseif (mb_strpos($scheduleText, 'السبت') !== false) {
                    $scheduledAtObj = now()->next(\Carbon\Carbon::SATURDAY)->setTime(18, 0);
                } elseif (mb_strpos($scheduleText, 'الأحد') !== false || mb_strpos($scheduleText, 'الاحد') !== false) {
                    $scheduledAtObj = now()->next(\Carbon\Carbon::SUNDAY)->setTime(18, 0);
                } elseif (mb_strpos($scheduleText, 'الإثنين') !== false || mb_strpos($scheduleText, 'الاثنين') !== false) {
                    $scheduledAtObj = now()->next(\Carbon\Carbon::MONDAY)->setTime(18, 0);
                } elseif (mb_strpos($scheduleText, 'الثلاثاء') !== false) {
                    $scheduledAtObj = now()->next(\Carbon\Carbon::TUESDAY)->setTime(18, 0);
                } elseif (mb_strpos($scheduleText, 'الأربعاء') !== false || mb_strpos($scheduleText, 'الاربعاء') !== false) {
                    $scheduledAtObj = now()->next(\Carbon\Carbon::WEDNESDAY)->setTime(18, 0);
                } elseif (mb_strpos($scheduleText, 'الخميس') !== false) {
                    $scheduledAtObj = now()->next(\Carbon\Carbon::THURSDAY)->setTime(18, 0);
                }

                App\Models\Session::create([
                    'teacher_id' => $prop->teacher_id,
                    'student_id' => $studentUserId ?: 1,
                    'post_id' => $prop->post_id,
                    'subject_name' => $subjectName,
                    'scheduled_at' => $scheduledAtObj->toDateTimeString(),
                    'duration_minutes' => 60,
                    'price' => (float) ($prop->proposed_rate ?? 150),
                    'status' => 'awaiting_payment',
                    'meeting_url' => 'https://meet.google.com/learnhub-session-' . $prop->id
                ]);
            }
        }

        $sessions = App\Models\Session::with(['student', 'teacher'])->get();
        return response()->json($sessions->map(function ($s) {
            $teacherName = $s->teacher->name ?? 'معلم LearnHub';
            $studentName = $s->student->name ?? 'طالب LearnHub';
            
            $hasReviewed = App\Models\Review::where('session_id', $s->id)
                ->where('student_id', $s->student_id ?? 0)
                ->exists();

            return [
                'id' => (string) $s->id,
                'studentId' => (string) ($s->student_id ?? ''),
                'studentName' => $studentName,
                'teacherId' => (string) $s->teacher_id,
                'teacherName' => $teacherName,
                'teacherAvatar' => 'https://ui-avatars.com/api/?name=' . urlencode($teacherName) . '&background=4f46e5&color=fff',
                'subject' => $s->subject_name ?? 'جلسة تعليمية',
                'scheduledAt' => $s->scheduled_at ?? $s->date ?? now()->toDateTimeString(),
                'durationMinutes' => (int) ($s->duration_minutes ?? $s->duration ?? 60),
                'price' => (float) ($s->price ?? 150),
                'status' => $s->status ?? 'awaiting_payment',
                'meetingUrl' => $s->meeting_url ?? 'https://meet.google.com',
                'hasReviewed' => $hasReviewed
            ];
        }));
    } catch (\Exception $e) {
        return response()->json([]);
    }
});


ApiRoute::post('/sessions', function (Request $request) {
    try {
        $studentUserInput = $request->input('studentId');
        $cleanStudentId = (int) str_replace('usr_student_', '', str_replace('usr_', '', $studentUserInput));
        
        $student = App\Models\User::find($cleanStudentId);
        if (!$student) {
            $student = App\Models\User::where('role', 'student')->first() ?? App\Models\User::first();
        }

        $teacherUserInput = $request->input('teacherId');
        $cleanTeacherId = (int) str_replace('tch_', '', str_replace('usr_', '', $teacherUserInput));
        
        $teacher = App\Models\User::find($cleanTeacherId);
        if (!$teacher) {
            $teacher = App\Models\User::where('role', 'teacher')->first() ?? App\Models\User::first();
        }

        $scheduledAtInput = $request->input('scheduledAt');
        $scheduledAtObj = now()->addDays(1)->setTime(18, 0);

        if ($scheduledAtInput) {
            if (mb_strpos($scheduledAtInput, 'الجمعة') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::FRIDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduledAtInput, 'السبت') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::SATURDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduledAtInput, 'الأحد') !== false || mb_strpos($scheduledAtInput, 'الاحد') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::SUNDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduledAtInput, 'الإثنين') !== false || mb_strpos($scheduledAtInput, 'الاثنين') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::MONDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduledAtInput, 'الثلاثاء') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::TUESDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduledAtInput, 'الأربعاء') !== false || mb_strpos($scheduledAtInput, 'الاربعاء') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::WEDNESDAY)->setTime(18, 0);
            } elseif (mb_strpos($scheduledAtInput, 'الخميس') !== false) {
                $scheduledAtObj = now()->next(\Carbon\Carbon::THURSDAY)->setTime(18, 0);
            }
        }

        $scheduledAtStr = $scheduledAtObj->toDateTimeString();

        // 1. STUDENT DOUBLE-BOOKING CHECK
        $studentConflict = App\Models\Session::where('student_id', $student->id)
            ->whereIn('status', ['awaiting_payment', 'confirmed', 'in_progress'])
            ->where('scheduled_at', $scheduledAtStr)
            ->first();

        if ($studentConflict) {
            return response()->json([
                'success' => false,
                'message' => 'عذراً، لديك بالفعل حصة مجهزة أو مسجلة في نفس هذا الموعد. لا يمكنك حجز حصة أخرى في نفس الوقت.'
            ], 422);
        }

        // 2. TEACHER CAPACITY & SESSION TYPE CHECK
        $teacherProfile = App\Models\TeacherProfile::where('user_id', $teacher->id)
            ->orWhere('id', $teacher->id)
            ->first();

        $sessionType = $teacherProfile ? ($teacherProfile->session_type ?? 'individual') : 'individual';
        $maxGroupStudents = $teacherProfile ? ((int)($teacherProfile->max_group_students ?? 5)) : 5;

        $existingTeacherSessionsCount = App\Models\Session::where('teacher_id', $teacher->id)
            ->whereIn('status', ['awaiting_payment', 'confirmed', 'in_progress'])
            ->where('scheduled_at', $scheduledAtStr)
            ->count();

        if ($sessionType === 'individual' && $existingTeacherSessionsCount >= 1) {
            return response()->json([
                'success' => false,
                'message' => 'عذراً، هذا الموعد محجوز بالكامل مع المعلم لحصة فردية. يرجى اختيار موعد آخر.'
            ], 422);
        }

        if ($sessionType === 'group' && $existingTeacherSessionsCount >= $maxGroupStudents) {
            return response()->json([
                'success' => false,
                'message' => 'عذراً، اكتملت سعة المجموعة لهذا الموعد لدى المعلم (' . $maxGroupStudents . ' طلاب كحد أقصى).'
            ], 422);
        }

        $price = (float) ($request->input('price') ?? 150);
        $duration = (int) ($request->input('durationMinutes') ?? 60);
        $subjectName = $request->input('subject') ?? 'حصة تعليمية';

        $session = App\Models\Session::create([
            'teacher_id' => $teacher->id,
            'student_id' => $student->id,
            'post_id' => $request->input('postId') ? (int) str_replace('pst_', '', $request->input('postId')) : null,
            'subject_name' => $subjectName,
            'scheduled_at' => $scheduledAtStr,
            'duration_minutes' => $duration,
            'price' => $price,
            'status' => 'awaiting_payment',
            'meeting_url' => 'https://meet.google.com/learnhub-session-' . time()
        ]);

        // Create notification for teacher
        try {
            \App\Models\Notification::create([
                'user_id' => $teacher->id,
                'title' => 'طلب حجز حصة جديدة! 📅',
                'message' => 'قام الطالب ' . $student->name . ' بحجز حصة جديدة في مادة ' . $subjectName . ' بمبلغ ' . $price . ' ج.م.',
                'type' => 'session',
                'link' => '/teacher/sessions',
                'read' => false
            ]);
        } catch (\Exception $e) {}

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

// Messages API - Dynamic Database Queries via ChatMessage Model
ApiRoute::get('/messages', function (Request $request) {
    try {
        $partnerId = $request->query('partnerId');
        $userId = $request->query('userId');
        
        $cleanPartnerId = $partnerId ? preg_replace('/[^0-9]/', '', $partnerId) : null;
        $cleanUserId = $userId ? preg_replace('/[^0-9]/', '', $userId) : null;

        if (!$cleanUserId || !$cleanPartnerId) {
            return response()->json([]);
        }

        $messages = \App\Models\ChatMessage::where(function($q) use ($cleanUserId, $cleanPartnerId) {
            $q->where('sender_id', $cleanUserId)->where('receiver_id', $cleanPartnerId);
        })->orWhere(function($q) use ($cleanUserId, $cleanPartnerId) {
            $q->where('sender_id', $cleanPartnerId)->where('receiver_id', $cleanUserId);
        })->orderBy('created_at', 'asc')->get();

        return response()->json($messages->map(function ($msg) use ($cleanUserId) {
            return [
                'id' => (string) $msg->id,
                'senderId' => (string) $msg->sender_id,
                'senderName' => $msg->sender->name ?? 'مستخدم',
                'receiverId' => (string) $msg->receiver_id,
                'receiverName' => $msg->receiver->name ?? 'مستخدم',
                'content' => $msg->content,
                'timestamp' => $msg->created_at ? $msg->created_at->format('H:i') : 'الآن',
                'isMine' => (string)$msg->sender_id === (string)$cleanUserId,
                'status' => $msg->read ? 'read' : 'sent',
                'isRead' => (bool)$msg->read
            ];
        }));
    } catch (\Exception $e) {
        return response()->json([]);
    }
});

ApiRoute::post('/messages', function (Request $request) {
    try {
        $senderId = $request->input('senderId');
        $cleanSenderId = $senderId ? preg_replace('/[^0-9]/', '', $senderId) : 1;
        
        $partnerId = $request->input('partnerId');
        $cleanPartnerId = $partnerId ? preg_replace('/[^0-9]/', '', $partnerId) : null;

        $msg = \App\Models\ChatMessage::create([
            'sender_id' => $cleanSenderId,
            'receiver_id' => $cleanPartnerId,
            'content' => $request->input('content') ?? '',
            'read' => false
        ]);

        return response()->json([
            'id' => (string) $msg->id,
            'senderId' => (string) $msg->sender_id,
            'receiverId' => (string) $msg->receiver_id,
            'content' => $msg->content,
            'timestamp' => $msg->created_at ? $msg->created_at->format('H:i') : 'الآن',
            'isMine' => true,
            'status' => 'sent',
            'isRead' => false
        ]);
    } catch (\Exception $e) {
        return response()->json(['error' => $e->getMessage()], 500);
    }
});

// Notifications API - Dynamic Database Queries via Notification Model
ApiRoute::get('/notifications', function (Request $request) {
    try {
        $userId = $request->query('user_id');
        $cleanUserId = $userId ? preg_replace('/[^0-9]/', '', $userId) : null;

        $query = \App\Models\Notification::query();
        if ($cleanUserId) {
            $query->where(function($q) use ($cleanUserId) {
                $q->where('user_id', $cleanUserId)->orWhereNull('user_id');
            });
        }

        $notifs = $query->orderBy('created_at', 'desc')->get();

        if ($notifs->isEmpty()) {
            // Seed initial notifications into MySQL notifications table
            \App\Models\Notification::create([
                'user_id' => $cleanUserId,
                'title' => 'مرحباً بك في LearnHub 👋',
                'message' => 'يمكنك تصفح المعلمين ونشر طلبات الدروس ومتابعة إشعاراتك أولاً بأول.',
                'type' => 'system',
                'link' => '/community',
                'read' => false
            ]);

            $notifs = \App\Models\Notification::where(function($q) use ($cleanUserId) {
                $q->where('user_id', $cleanUserId)->orWhereNull('user_id');
            })->orderBy('created_at', 'desc')->get();
        }

        return response()->json($notifs->map(function ($n) {
            return [
                'id' => (string) $n->id,
                'title' => $n->title,
                'message' => $n->message,
                'time' => $n->created_at ? $n->created_at->diffForHumans() : 'مؤخراً',
                'read' => (bool) $n->read,
                'type' => $n->type ?? 'system',
                'link' => $n->link
            ];
        }));
    } catch (\Exception $e) {
        return response()->json([]);
    }
});


ApiRoute::post('/notifications/read', function (Request $request) {
    try {
        if ($request->input('all')) {
            \App\Models\Notification::query()->update(['read' => true]);
        } elseif ($id = $request->input('id')) {
            \App\Models\Notification::where('id', $id)->update(['read' => true]);
        }
        return response()->json(['success' => true]);
    } catch (\Exception $e) {
        return response()->json(['success' => false]);
    }
});

// Payments Checkout API
ApiRoute::post('/payments/checkout', function (Request $request) {
    try {
        $sessionId = $request->input('session_id') ?? $request->input('sessionId');
        $cleanSessionId = $sessionId ? preg_replace('/[^0-9]/', '', (string)$sessionId) : null;
        
        $session = App\Models\Session::find($cleanSessionId ?: $sessionId);
        if ($session) {
            $session->update([
                'status' => 'confirmed'
            ]);

            // Create Payment log record
            try {
                \App\Models\Payment::create([
                    'session_id' => $session->id,
                    'user_id' => $request->input('user_id') ?? $session->student_id,
                    'amount' => $session->price ?? 150,
                    'payment_method' => $request->input('payment_method') ?? 'card',
                    'status' => 'completed'
                ]);
            } catch (\Exception $e) {}

            // Send notification to Teacher
            try {
                \App\Models\Notification::create([
                    'user_id' => $session->teacher_id,
                    'title' => 'تم تأكيد سداد الجلسة! 💳🎉',
                    'message' => 'قام الطالب بإتمام سداد حجز مادة ' . ($session->subject_name ?? 'الدرس') . '. الحصة الآن مؤكدة ويمكنك البدء في الموعد المحدد.',
                    'type' => 'session',
                    'link' => '/teacher/sessions',
                    'read' => false
                ]);
            } catch (\Exception $e) {}

            // Send notification to Student
            try {
                \App\Models\Notification::create([
                    'user_id' => $session->student_id,
                    'title' => 'تم تأكيد حجزك وسداد الحصة بنجاح! 💳✨',
                    'message' => 'شكراً لك، تم سداد الحصة ومؤكدة بنجاح. يمكنك الانضمام عبر رابط البث المباشر في الموعد المحدد.',
                    'type' => 'session',
                    'link' => '/student/sessions',
                    'read' => false
                ]);
            } catch (\Exception $e) {}

            return response()->json(['success' => true, 'session' => $session]);
        }
        return response()->json(['success' => false, 'message' => 'الجلسة غير موجودة'], 404);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
});

// Admin Users Management API
ApiRoute::get('/admin/users', function (Request $request) {
    try {
        $users = App\Models\User::orderBy('id', 'desc')->get()->map(function ($u) {
            return [
                'id' => (string) $u->id,
                'name' => $u->name,
                'email' => $u->email,
                'role' => $u->role,
                'phone' => $u->phone,
                'avatar' => $u->avatar ?? 'https://ui-avatars.com/api/?name=' . urlencode($u->name) . '&background=0D8ABC&color=fff',
                'created_at' => $u->created_at ? $u->created_at->format('Y-m-d H:i') : now()->format('Y-m-d H:i')
            ];
        });
        return response()->json(['success' => true, 'data' => $users]);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
});

ApiRoute::post('/admin/users', function (Request $request) {
    try {
        $request->validate([
            'name' => 'required|string',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|min:6',
            'role' => 'required|in:student,teacher,parent,admin'
        ]);

        $user = App\Models\User::create([
            'name' => $request->input('name'),
            'email' => $request->input('email'),
            'password' => \Illuminate\Support\Facades\Hash::make($request->input('password')),
            'role' => $request->input('role'),
            'phone' => $request->input('phone'),
            'avatar' => 'https://ui-avatars.com/api/?name=' . urlencode($request->input('name')) . '&background=4c007e&color=fff'
        ]);

        if ($user->role === 'teacher') {
            App\Models\TeacherProfile::create([
                'user_id' => $user->id,
                'bio' => 'معلم جديد بالمنصة',
                'hourly_rate' => 150,
                'is_verified' => false
            ]);
        } elseif ($user->role === 'student') {
            App\Models\Student::create([
                'user_id' => $user->id,
                'name' => $user->name,
                'email' => $user->email
            ]);
        }

        return response()->json([
            'success' => true,
            'message' => 'تم إنشاء المستخدم بنجاح',
            'user' => [
                'id' => (string)$user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'phone' => $user->phone,
                'avatar' => $user->avatar
            ]
        ]);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 422);
    }
});

ApiRoute::put('/admin/users/{id}', function (Request $request, $id) {
    try {
        $user = App\Models\User::find($id);
        if (!$user) {
            return response()->json(['success' => false, 'message' => 'المستخدم غير موجود'], 404);
        }

        $data = [
            'name' => $request->input('name', $user->name),
            'email' => $request->input('email', $user->email),
            'role' => $request->input('role', $user->role),
            'phone' => $request->input('phone', $user->phone)
        ];

        if ($request->filled('password')) {
            $data['password'] = \Illuminate\Support\Facades\Hash::make($request->input('password'));
        }

        $user->update($data);

        return response()->json(['success' => true, 'message' => 'تم تحديث بيانات المستخدم بنجاح', 'user' => $user]);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
});

ApiRoute::delete('/admin/users/{id}', function ($id) {
    try {
        $user = App\Models\User::find($id);
        if (!$user) {
            return response()->json(['success' => false, 'message' => 'المستخدم غير موجود'], 404);
        }

        // Delete relations if any
        App\Models\TeacherProfile::where('user_id', $id)->delete();
        App\Models\Student::where('user_id', $id)->delete();
        $user->delete();

        return response()->json(['success' => true, 'message' => 'تم حذف المستخدم بنجاح']);
    } catch (\Exception $e) {
        return response()->json(['success' => false, 'message' => $e->getMessage()], 500);
    }
});






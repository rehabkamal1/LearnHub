<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\TutoringSession;
use App\Models\User;
use App\Models\TeacherProposal;
use App\Models\Post;
use Carbon\Carbon;

class BookingController extends Controller
{
    public function checkAvailability(Request $request)
    {
        $request->validate([
            'teacher_id' => 'required|exists:users,id',
            'scheduled_at' => 'required|date',
            'duration_minutes' => 'nullable|integer|min:15|max:240',
        ]);

        $teacherId = $request->input('teacher_id');
        $startTime = Carbon::parse($request->input('scheduled_at'));
        $duration = $request->input('duration_minutes', 60);
        $endTime = (clone $startTime)->addMinutes($duration);

        $conflict = TutoringSession::where('teacher_id', $teacherId)
            ->whereIn('status', ['confirmed', 'in_progress', 'awaiting_payment'])
            ->where(function ($q) use ($startTime, $endTime) {
                $q->whereBetween('scheduled_at', [$startTime->subMinutes(1), $endTime->addMinutes(1)]);
            })->exists();

        if ($conflict) {
            return response()->json([
                'available' => false,
                'message' => 'الموعد المحدد محجوز أو في انتظار السداد لمعلم آخر. يرجى اختيار موعد آخر.'
            ], 200);
        }

        return response()->json([
            'available' => true,
            'message' => 'الموعد المتاع متوفر للحجز!'
        ], 200);
    }

    public function index(Request $request)
    {
        $query = TutoringSession::with(['teacher', 'student', 'subject', 'payment', 'earning'])
            ->orderBy('scheduled_at', 'desc');

        if ($request->has('role') && $request->has('user_id')) {
            $role = $request->input('role');
            $userId = $request->input('user_id');

            if ($role === 'teacher') {
                $query->where('teacher_id', $userId);
            } else if ($role === 'student') {
                $query->where('student_id', $userId);
            }
        }

        if ($request->has('status')) {
            $query->where('status', $request->input('status'));
        }

        $sessions = $query->get();

        return response()->json([
            'data' => $sessions->map(function ($s) {
                return [
                    'id' => 'ses_' . $s->id,
                    'rawId' => $s->id,
                    'teacherId' => (string)$s->teacher_id,
                    'teacherName' => $s->teacher ? $s->teacher->name : 'معلم LearnHub',
                    'teacherAvatar' => $s->teacher ? $s->teacher->avatar : 'https://ui-avatars.com/api/?name=Teacher',
                    'studentId' => (string)$s->student_id,
                    'studentName' => $s->student ? $s->student->name : 'طالب LearnHub',
                    'studentAvatar' => $s->student ? $s->student->avatar : 'https://ui-avatars.com/api/?name=Student',
                    'subject' => $s->subject_name ?: ($s->subject ? $s->subject->name : 'مادة عامة'),
                    'scheduledAt' => $s->scheduled_at ? $s->scheduled_at->toIso8601String() : null,
                    'formattedDate' => $s->scheduled_at ? $s->scheduled_at->format('Y-m-d h:i A') : '',
                    'durationMinutes' => $s->duration_minutes,
                    'price' => (float)$s->price,
                    'status' => $s->status,
                    'meetingUrl' => $s->meeting_url ?: 'https://meet.jit.si/LearnHub_Session_' . $s->id,
                    'isPaid' => $s->payment && $s->payment->status === 'paid',
                    'createdAt' => $s->created_at ? $s->created_at->diffForHumans() : '',
                ];
            })
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'teacher_id' => 'required|exists:users,id',
            'student_id' => 'required|exists:users,id',
            'subject_id' => 'nullable|exists:subjects,id',
            'subject_name' => 'nullable|string',
            'scheduled_at' => 'required|date',
            'duration_minutes' => 'nullable|integer',
            'price' => 'required|numeric|min:0',
        ]);

        // Guard against double booking
        $startTime = Carbon::parse($validated['scheduled_at']);
        $conflict = TutoringSession::where('teacher_id', $validated['teacher_id'])
            ->whereIn('status', ['confirmed', 'in_progress', 'awaiting_payment'])
            ->whereBetween('scheduled_at', [(clone $startTime)->subMinutes(30), (clone $startTime)->addMinutes(30)])
            ->exists();

        if ($conflict) {
            return response()->json([
                'message' => 'الموعد المحدد يتعارض مع حجز آخر للمعلم.'
            ], 422);
        }

        $session = TutoringSession::create([
            'teacher_id' => $validated['teacher_id'],
            'student_id' => $validated['student_id'],
            'subject_id' => $validated['subject_id'] ?? null,
            'subject_name' => $validated['subject_name'] ?? 'مادة تعليمية',
            'scheduled_at' => $startTime,
            'duration_minutes' => $validated['duration_minutes'] ?? 60,
            'price' => $validated['price'],
            'status' => 'awaiting_payment',
            'meeting_url' => 'https://meet.jit.si/LearnHub_Session_' . time() . '_' . rand(100, 999),
        ]);

        return response()->json([
            'message' => 'تم إنشاء طلب الحجز بنجاح، يرجى استكمال السداد لتأكيد الجلسة.',
            'session' => [
                'id' => 'ses_' . $session->id,
                'rawId' => $session->id,
                'status' => $session->status,
                'price' => (float)$session->price,
            ]
        ], 201);
    }

    public function acceptProposal(Request $request)
    {
        $validated = $request->validate([
            'post_id' => 'required',
            'teacher_id' => 'required|exists:users,id',
            'student_id' => 'required|exists:users,id',
            'price' => 'required|numeric|min:0',
            'scheduled_at' => 'nullable|date',
        ]);

        $cleanPostId = str_replace('pst_', '', $validated['post_id']);

        $session = TutoringSession::create([
            'teacher_id' => $validated['teacher_id'],
            'student_id' => $validated['student_id'],
            'post_id' => is_numeric($cleanPostId) ? $cleanPostId : null,
            'subject_name' => 'جلسة خاصة بناءً على العرض',
            'scheduled_at' => $validated['scheduled_at'] ? Carbon::parse($validated['scheduled_at']) : Carbon::now()->addDays(1),
            'duration_minutes' => 60,
            'price' => $validated['price'],
            'status' => 'awaiting_payment',
            'meeting_url' => 'https://meet.jit.si/LearnHub_Proposal_' . time(),
        ]);

        return response()->json([
            'message' => 'تم قبول العرض وتحويله إلى حجز بانتظار السداد بنجاح!',
            'session' => [
                'id' => 'ses_' . $session->id,
                'rawId' => $session->id,
                'status' => $session->status,
                'price' => (float)$session->price,
            ]
        ], 200);
    }

    public function cancelBooking(Request $request, $id)
    {
        $session = TutoringSession::findOrFail($id);
        $reason = $request->input('reason', 'إلغاء بناءً على طلب المستخدم');

        $session->update([
            'status' => 'cancelled',
            'cancellation_reason' => $reason,
            'cancelled_at' => Carbon::now(),
        ]);

        return response()->json([
            'message' => 'تم إلغاء الحجز بنجاح.',
            'session' => $session
        ]);
    }

    public function completeSession(Request $request, $id)
    {
        $session = TutoringSession::findOrFail($id);
        $session->update(['status' => 'completed']);

        // Move earning to pending_balance if exists
        if ($session->earning) {
            $session->earning->update([
                'status' => 'pending_balance',
                'available_at' => Carbon::now()->addHours(24) // 24h dispute window
            ]);
        }

        return response()->json([
            'message' => 'تم تأكيد إكمال الحصة بنجاح وتحويل المستحقات للرصيد المعلق.',
            'session' => $session
        ]);
    }
}

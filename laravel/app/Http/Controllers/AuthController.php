<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Student;
use App\Models\TeacherProfile;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    // API Register Method
    public function apiRegister(Request $request)
    {
        try {
            $validator = Validator::make($request->all(), [
                'name' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users',
                'password' => 'required|string|min:6',
                'role' => 'required|in:student,teacher,parent,admin',
                'phone' => 'nullable|string'
            ]);

            if ($validator->fails()) {
                return response()->json([
                    'success' => false,
                    'message' => 'بيانات التسجيل غير صالحة',
                    'errors' => $validator->errors()
                ], 422);
            }

            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => $request->role,
                'phone' => $request->phone,
            ]);

            if ($request->role === 'student') {
                Student::create([
                    'user_id' => $user->id,
                    'grade' => $request->gradeLevel ?? 'الثانوية العامة - الصف الثالث',
                    'guardian_name' => 'ولي الأمر',
                    'guardian_phone' => $request->phone ?? '',
                    'address' => 'مصر',
                ]);
            } elseif ($request->role === 'teacher') {
                TeacherProfile::create([
                    'user_id' => $user->id,
                    'bio' => 'معلم معتمد ومسجل على منصة LearnHub.',
                    'subjects' => json_encode([$request->subject ?? 'الرياضيات']),
                    'education_levels' => 'جميع المراحل الدراسية',
                    'experience_years' => 5,
                    'hourly_rate' => 150,
                    'location' => 'مصر',
                    'rating' => 5.0,
                    'total_reviews' => 0,
                    'is_verified' => true,
                ]);
            }

            // Avatar placeholder based on name
            $avatar = 'https://ui-avatars.com/api/?name=' . urlencode($user->name) . '&background=4f46e5&color=fff';

            return response()->json([
                'success' => true,
                'message' => 'تم إنشاء الحساب بنجاح!',
                'user' => [
                    'id' => (string) $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role,
                    'avatar' => $avatar,
                    'phone' => $user->phone
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'success' => false,
                'message' => 'خطأ أثناء إنشاء الحساب: ' . $e->getMessage()
            ], 500);
        }
    }

    // API Login Method
    public function apiLogin(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required'
        ]);

        if ($validator->fails()) {
            return response()->json([
                'success' => false,
                'message' => 'يرجى كتابة البريد وكلمة المرور بشكل صحيح',
                'errors' => $validator->errors()
            ], 422);
        }

        $user = User::where('email', $request->email)->first();

        // Auto-seed admin user if logging in as admin and user doesn't exist yet
        if (!$user && ($request->email === 'admin@learnhub.com' || $request->email === 'admin@tutoring.com')) {
            $user = User::create([
                'name' => 'مدير النظام (Admin)',
                'email' => $request->email,
                'password' => Hash::make($request->password ?: 'admin123'),
                'role' => 'admin',
                'phone' => '01000000000'
            ]);
        }

        if (!$user || !Hash::check($request->password, $user->password)) {

            return response()->json([
                'success' => false,
                'message' => 'البريد الإلكتروني أو كلمة المرور غير صحيحة'
            ], 401);
        }

        $avatar = 'https://ui-avatars.com/api/?name=' . urlencode($user->name) . '&background=4f46e5&color=fff';

        return response()->json([
            'success' => true,
            'message' => 'تم تسجيل الدخول بنجاح!',
            'user' => [
                'id' => (string) $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'role' => $user->role,
                'avatar' => $avatar,
                'phone' => $user->phone
            ]
        ]);
    }
}
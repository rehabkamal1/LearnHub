<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Post;
use App\Models\User;
use App\Models\Subject;

class PostSeeder extends Seeder
{
    public function run(): void
    {
        $studentUser = User::where('role', 'student')->first() ?? User::first();
        $teacherUser = User::where('role', 'teacher')->first() ?? User::first();

        $mathSubject = Subject::where('slug', 'math')->first();
        $physicsSubject = Subject::where('slug', 'physics')->first();
        $englishSubject = Subject::where('slug', 'english')->first();

        if ($studentUser) {
            Post::firstOrCreate([
                'title' => 'مطلوب مدرس رياضيات لشرح التفاضل والتكامل 📐'
            ], [
                'user_id' => $studentUser->id,
                'post_type' => 'student_request',
                'title' => 'مطلوب مدرس رياضيات لشرح التفاضل والتكامل 📐',
                'subject_id' => $mathSubject ? $mathSubject->id : null,
                'education_level' => 'ثانوية عامة',
                'budget' => 200.00,
                'preferred_schedule' => json_encode(['السبت', 'الثلاثاء']),
                'description' => "مرحباً بكم جميعاً! أنا طالب ثانوية عامة وبحاجة إلى معلم رياضيات متميز لشرح وحدة التفاضل والتكامل وحل تدريبات وبنك الأسئلة.\nالحصص أونلاين عبر الزوم.",
                'likes_count' => 5,
                'comments_count' => 2,
                'status' => 'active'
            ]);

            Post::firstOrCreate([
                'title' => 'كيفية المذاكرة الصحيحة لمادة الفيزياء للثانوية العامة؟ ⚡'
            ], [
                'user_id' => $studentUser->id,
                'post_type' => 'question',
                'title' => 'كيفية المذاكرة الصحيحة لمادة الفيزياء للثانوية العامة؟ ⚡',
                'subject_id' => $physicsSubject ? $physicsSubject->id : null,
                'education_level' => 'ثانوية عامة',
                'budget' => null,
                'preferred_schedule' => null,
                'description' => 'السلام عليكم، أعاني من صعوبة في تطبيق قوانين الفيزياء الكهربية وحدس المسائل المتقدمة. هل هناك نصائح من المعلمين أو الطلاب المتفوقين لخطة مذاكرة فعالة؟',
                'likes_count' => 12,
                'comments_count' => 4,
                'status' => 'active'
            ]);
        }

        if ($teacherUser) {
            Post::firstOrCreate([
                'title' => 'ملخص وقواعد تجميعية لأهم أزمنة اللغة الإنجليزية 🔤'
            ], [
                'user_id' => $teacherUser->id,
                'post_type' => 'teacher_post',
                'title' => 'ملخص وقواعد تجميعية لأهم أزمنة اللغة الإنجليزية 🔤',
                'subject_id' => $englishSubject ? $englishSubject->id : null,
                'education_level' => 'جميع المراحل',
                'budget' => null,
                'preferred_schedule' => null,
                'description' => "نصائح وإرشادات سريعة لإتقان الفرق بين Present Perfect و Past Simple:\n1. استخدم Past Simple للحدث المكتمل في وقت محدد بالماضي.\n2. استخدم Present Perfect للحدث الممتد أثره للحاضر.\nيسعدني استقبال استفساراتكم في التعليقات!",
                'image_url' => 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&auto=format&fit=crop&q=60',
                'likes_count' => 24,
                'comments_count' => 8,
                'status' => 'active'
            ]);
        }
    }
}

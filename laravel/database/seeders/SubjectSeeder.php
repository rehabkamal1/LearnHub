<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Subject;

class SubjectSeeder extends Seeder
{
    public function run(): void
    {
        $subjects = [
            ['name' => 'الرياضيات', 'slug' => 'math', 'icon' => '📐'],
            ['name' => 'الفيزياء', 'slug' => 'physics', 'icon' => '⚡'],
            ['name' => 'الكيمياء', 'slug' => 'chemistry', 'icon' => '🧪'],
            ['name' => 'اللغة العربية', 'slug' => 'arabic', 'icon' => '📖'],
            ['name' => 'اللغة الإنجليزية', 'slug' => 'english', 'icon' => '🔤'],
            ['name' => 'الأحياء', 'slug' => 'biology', 'icon' => '🧬'],
            ['name' => 'العلوم', 'slug' => 'science', 'icon' => '🔬'],
            ['name' => 'التاريخ والتربية الوطنية', 'slug' => 'history', 'icon' => '🏛️'],
            ['name' => 'الجغرافيا', 'slug' => 'geography', 'icon' => '🌍'],
            ['name' => 'اللغة الفرنسية', 'slug' => 'french', 'icon' => '🇫🇷'],
            ['name' => 'الحاسب الآلي والبرمجة', 'slug' => 'computer', 'icon' => '💻'],
        ];

        foreach ($subjects as $s) {
            Subject::firstOrCreate(['slug' => $s['slug']], $s);
        }
    }
}

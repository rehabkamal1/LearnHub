import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

interface Subject {
  id: string;
  name: string;
  icon: string;
  teachersCount: number;
  bgGradient: string;
}

@Component({
  selector: 'app-subjects-section',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="py-12 sm:py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Header -->
        <div class="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span class="text-xs font-bold text-indigo-600 uppercase font-cairo tracking-wide">المواد المتاحة</span>
            <h2 class="text-2xl sm:text-3xl font-black text-slate-900 mt-1 font-cairo">ابحث حسب المادة الدراسية</h2>
            <p class="text-sm text-slate-500 font-medium mt-1">اختر المادة التي تريد تعلمها وابدأ رحلتك التعليمية مع معلم خبير.</p>
          </div>
          <a routerLink="/teachers" class="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-600 hover:text-indigo-700 font-cairo hover:underline">
            <span>تصفح جميع المواد</span>
            <span>←</span>
          </a>
        </div>

        <!-- Subjects Grid (Mobile: 2 cols, Desktop: 4 cols) -->
        <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
          <a *ngFor="let subject of subjects" 
             [routerLink]="['/teachers']" 
             [queryParams]="{ subject: subject.id }"
             class="group relative bg-white border border-slate-200/80 rounded-2xl p-5 shadow-sm hover:shadow-md hover:border-indigo-200 transition-all duration-300 flex flex-col justify-between">
            
            <div class="flex items-center justify-between mb-4">
              <div [class]="'w-12 h-12 rounded-2xl flex items-center justify-center text-2xl transition-transform group-hover:scale-110 ' + subject.bgGradient">
                {{ subject.icon }}
              </div>
              <span class="text-[11px] font-extrabold text-slate-400 group-hover:text-indigo-600 transition-colors">←</span>
            </div>

            <div>
              <h3 class="text-base font-extrabold text-slate-900 group-hover:text-indigo-600 transition-colors font-cairo">
                {{ subject.name }}
              </h3>
              <p class="text-xs text-slate-500 font-bold mt-1">
                {{ subject.teachersCount }} معلم متوفر
              </p>
            </div>

          </a>
        </div>

      </div>
    </section>
  `
})
export class SubjectsSectionComponent {
  subjects: Subject[] = [
    { id: 'math', name: 'الرياضيات', icon: '📐', teachersCount: 245, bgGradient: 'bg-blue-50 text-blue-600' },
    { id: 'physics', name: 'الفيزياء', icon: '⚡', teachersCount: 180, bgGradient: 'bg-indigo-50 text-indigo-600' },
    { id: 'chemistry', name: 'الكيمياء', icon: '🧪', teachersCount: 150, bgGradient: 'bg-purple-50 text-purple-600' },
    { id: 'english', name: 'اللغة الإنجليزية', icon: '🔤', teachersCount: 320, bgGradient: 'bg-emerald-50 text-emerald-600' },
    { id: 'arabic', name: 'اللغة العربية', icon: '📖', teachersCount: 210, bgGradient: 'bg-amber-50 text-amber-600' },
    { id: 'biology', name: 'الأحياء', icon: '🧬', teachersCount: 135, bgGradient: 'bg-rose-50 text-rose-600' },
    { id: 'cs', name: 'الحاسب والبرمجة', icon: '💻', teachersCount: 95, bgGradient: 'bg-cyan-50 text-cyan-600' },
    { id: 'french', name: 'اللغة الفرنسية', icon: '🇫🇷', teachersCount: 88, bgGradient: 'bg-teal-50 text-teal-600' }
  ];
}

import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Teacher } from '../../models/home.models';

@Component({
  selector: 'app-featured-teachers',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="py-16 sm:py-20 bg-white font-cairo" dir="rtl">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Header & Category Filter Pills (Matching Figma Design) -->
        <div class="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 border-b border-slate-100 pb-6">
          <div>
            <span class="text-xs font-black text-indigo-700 uppercase tracking-wide bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">المدرسون الأكثر طلباً</span>
            <h2 class="text-3xl font-black text-slate-900 mt-2">المدرسون والجلسات الشائعة</h2>
          </div>

          <!-- Category Filter Tabs -->
          <div class="flex flex-wrap items-center gap-2">
            <button 
              *ngFor="let cat of categories; let i = index" 
              (click)="selectedCategory = cat"
              [class]="selectedCategory === cat ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
              class="px-4 py-2 rounded-full text-xs font-black transition-all"
            >
              {{ cat }}
            </button>
          </div>
        </div>

        <!-- Skeleton Loading State -->
        <div *ngIf="isLoading" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div *ngFor="let item of [1,2,3,4]" class="bg-white border border-slate-200/80 rounded-3xl p-5 shadow-sm space-y-4 animate-pulse">
            <div class="h-44 bg-slate-200 rounded-2xl"></div>
            <div class="h-4 bg-slate-200 rounded-md w-3/4"></div>
            <div class="h-3 bg-slate-200 rounded-md w-1/2"></div>
            <div class="h-8 bg-slate-200 rounded-xl w-full pt-4"></div>
          </div>
        </div>

        <!-- Empty State -->
        <div *ngIf="!isLoading && filteredTeachers.length === 0" class="bg-slate-50 border border-slate-200/80 rounded-3xl p-12 text-center my-6">
          <div class="w-16 h-16 bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center text-2xl mx-auto mb-4">🔍</div>
          <h3 class="text-lg font-bold text-slate-800">لا يوجد مدرسين في هذا التخصص حالياً</h3>
          <p class="text-xs text-slate-500 mt-1">جرب اختيار قسم آخر أو تصفح قائمة المعلمين الكاملة.</p>
        </div>

        <!-- Teachers Grid (Displaying Passed Teachers with Green Price Tag Badge) -->
        <div *ngIf="!isLoading && filteredTeachers.length > 0" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div *ngFor="let teacher of filteredTeachers" 
               class="bg-white border border-slate-200/90 rounded-3xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 flex flex-col justify-between group">
            
            <div>
              <!-- Top Image with Green Price Tag Badge (Matching Figma Design) -->
              <div class="relative mb-4 overflow-hidden rounded-2xl">
                <img [src]="teacher.avatar" [alt]="teacher.name" class="w-full h-48 rounded-2xl object-cover border border-slate-100 transition-transform duration-500 group-hover:scale-105">
                
                <!-- Green Starburst Price Tag Badge -->
                <div class="absolute bottom-3 left-3 bg-indigo-600 text-white font-black text-xs px-3 py-1.5 rounded-xl shadow-lg border border-indigo-500 flex items-center gap-1">
                  <span>{{ teacher.price }} ج.م</span>
                  <span class="text-[10px] text-indigo-200 font-bold">/حصة</span>
                </div>

                <!-- Verified Badge -->
                <div *ngIf="teacher.verified" class="absolute top-3 right-3 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-black text-indigo-700 shadow-md flex items-center gap-1">
                  <span>✓ معلم موثق</span>
                </div>
              </div>

              <!-- Teacher Info -->
              <div class="flex items-center justify-between">
                <h3 class="text-base font-black text-slate-900 flex items-center gap-1.5">
                  <span>{{ teacher.name }}</span>
                </h3>
              </div>

              <p class="text-xs text-slate-500 font-extrabold mt-0.5">{{ teacher.subject }} • خبرة {{ teacher.experience }}</p>

              <!-- Rating -->
              <div class="flex items-center gap-1.5 text-xs font-bold mt-3 bg-amber-50 border border-amber-100 px-3 py-1.5 rounded-xl w-fit">
                <span class="text-amber-500">⭐</span>
                <span class="text-slate-900 font-black">{{ teacher.rating }}</span>
                <span class="text-slate-400 font-medium">({{ teacher.reviewsCount }} تقييم)</span>
              </div>
            </div>

            <!-- Bottom CTA -->
            <div class="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
              <a [routerLink]="['/teachers', teacher.id]" class="w-full text-center py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-xl transition-all shadow-md">
                عرض الملف والحجز
              </a>
            </div>

          </div>
        </div>

      </div>
    </section>
  `
})
export class FeaturedTeachersComponent {
  @Input() teachers: Teacher[] = [];
  @Input() isLoading: boolean = false;

  categories: string[] = ['الكل', 'الرياضيات', 'الفيزياء', 'اللغات', 'البرمجة', 'العلوم'];
  selectedCategory: string = 'الكل';

  get filteredTeachers(): Teacher[] {
    if (this.selectedCategory === 'الكل') return this.teachers;
    return this.teachers.filter(t => t.subject.includes(this.selectedCategory));
  }
}

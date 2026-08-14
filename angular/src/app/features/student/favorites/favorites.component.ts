import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TeacherService } from '../../../core/services/teacher.service';
import { FavoriteService } from '../../../core/services/favorite.service';
import { TeacherProfile } from '../../../core/models/teacher.model';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-student-favorites',
  standalone: true,
  imports: [CommonModule, RouterLink, StarRatingComponent],
  template: `
    <div class="space-y-8 py-4 font-cairo" dir="rtl">
      
      <!-- HERO HEADER -->
      <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm">
        <div class="flex items-center gap-4">
          <div class="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl font-bold border border-rose-100">
            ❤️
          </div>
          <div>
            <h1 class="text-xl sm:text-2xl font-black text-slate-900">المدرسون المفصلون (My Favorite Teachers)</h1>
            <p class="text-xs text-slate-500 mt-1">قائمتك الخاصة من المعلمين المميزين لحجز الحصص والتواصل السريع.</p>
          </div>
        </div>
        <a routerLink="/teachers" class="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md transition-all">
          🔍 استعراض دليل المعلمين
        </a>
      </div>

      <!-- FAVORITE TEACHERS GRID -->
      <div *ngIf="favoriteTeachers.length > 0; else noFavsTpl" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <div *ngFor="let teacher of favoriteTeachers" class="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all space-y-4 flex flex-col justify-between relative group">
          
          <!-- Heart Toggle Badge -->
          <button 
            (click)="favoriteService.toggleFavorite(teacher.id)" 
            class="absolute top-5 left-5 w-9 h-9 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center shadow-sm hover:scale-110 transition-all"
            title="إزالة من المفضلة"
          >
            ❤️
          </button>

          <div>
            <div class="flex items-center gap-4 mb-4">
              <img [src]="teacher.avatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(teacher.name) + '&background=4c007e&color=fff'" [alt]="teacher.name" class="w-16 h-16 rounded-2xl object-cover border border-slate-100 shadow-sm">
              <div>
                <h3 class="text-base font-black text-slate-900 flex items-center gap-1.5">
                  <span>{{ teacher.name }}</span>
                  <span *ngIf="teacher.isVerified" class="text-emerald-500 text-xs" title="معلم موثق">✓</span>
                </h3>
                <span class="text-xs text-slate-500 font-bold block mt-0.5">
                  {{ formatSubjects(teacher.subjects) }}
                </span>
                <span class="text-[11px] text-slate-400 font-medium">خبرة {{ teacher.experienceYears || 5 }} سنوات</span>
              </div>
            </div>

            <div class="flex items-center gap-2 bg-amber-50 p-2.5 rounded-xl border border-amber-100/80 mb-4">
              <app-star-rating [rating]="teacher.rating || 4.9" [readonly]="true"></app-star-rating>
              <span class="text-xs font-bold text-slate-800">{{ teacher.rating || 4.9 }}</span>
              <span class="text-xs text-slate-400">({{ teacher.totalReviews || 45 }} تقييم)</span>
            </div>

            <p class="text-xs text-slate-600 line-clamp-2 bg-slate-50 p-3 rounded-xl border border-slate-100 leading-relaxed font-medium">
              "{{ teacher.bio || 'معلم متخصص ومتميز في تقديم الشرح والمتابعة المستمرة لجميع الصفوف.' }}"
            </p>
          </div>

          <div class="pt-4 border-t border-slate-100 flex items-center justify-between">
            <div>
              <span class="text-[10px] text-slate-400 font-bold block">سعر الحصة</span>
              <span class="text-base font-black text-emerald-600">{{ teacher.hourlyRate || 150 }} ج.م</span>
            </div>

            <a [routerLink]="['/teachers', teacher.id]" class="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md transition-all">
              عرض البروفايل والحجز
            </a>
          </div>

        </div>
      </div>

      <ng-template #noFavsTpl>
        <div class="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-4 shadow-sm">
          <div class="w-16 h-16 rounded-full bg-rose-50 text-rose-500 flex items-center justify-center mx-auto text-2xl">❤️</div>
          <h4 class="text-base font-bold text-slate-900">قائمة المفضلات فارغة</h4>
          <p class="text-xs text-slate-500">اضغط على زر القلب ❤️ بجوار أي معلم لإضافته لقائمتك المفضلة للوصول السريع.</p>
          <a routerLink="/teachers" class="inline-block px-6 py-3 bg-indigo-600 text-white rounded-xl text-xs font-bold shadow-md">
            تصفح المدرسين المعتمدين
          </a>
        </div>
      </ng-template>

    </div>
  `
})
export class StudentFavoritesComponent implements OnInit {
  teacherService = inject(TeacherService);
  favoriteService = inject(FavoriteService);

  get favoriteTeachers(): TeacherProfile[] {
    const favIds = this.favoriteService.favoriteIds();
    const all = this.teacherService.getTeachers();
    return all.filter(t => favIds.includes(String(t.id)) || favIds.includes(String(t.userId)));
  }

  ngOnInit() {
    this.favoriteService.reloadFavorites();
    this.teacherService.fetchTeachers().subscribe();
  }

  formatSubjects(subjects: any): string {
    if (Array.isArray(subjects)) return subjects.join(' • ');
    return String(subjects || 'مادة تخصصية');
  }

  encodeURIComponent(str: string): string {
    return encodeURIComponent(str || 'Teacher');
  }
}

import { Component, Input, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TeacherProfile } from '../../../core/models/teacher.model';
import { StarRatingComponent } from '../star-rating/star-rating.component';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-teacher-card',
  standalone: true,
  imports: [CommonModule, RouterLink, StarRatingComponent],
  template: `
    <div class="group bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative flex flex-col justify-between h-full font-cairo">
      <!-- Top Badges -->
      <div class="flex items-center justify-between mb-4">
        <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-100">
          {{ teacher.sessionType === 'individual' ? 'جلسات فردية' : (teacher.sessionType === 'group' ? 'جلسات جماعية' : 'فردي وجماعي') }}
        </span>
        <span *ngIf="teacher.isVerified" class="inline-flex items-center text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-100">
          <svg class="w-3.5 h-3.5 ml-1 fill-blue-600" viewBox="0 0 24 24">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
          </svg>
          معلم موثق
        </span>
      </div>

      <!-- Info Header -->
      <div class="flex items-start gap-4 mb-4">
        <div class="relative flex-shrink-0">
          <img [src]="teacher.avatar" [alt]="teacher.name" class="w-16 h-16 rounded-2xl object-cover border-2 border-indigo-100 group-hover:border-indigo-500 transition-colors shadow-sm" width="64" height="64" loading="lazy">
          <span class="absolute -bottom-1 -right-1 w-4 h-4 bg-emerald-500 border-2 border-white rounded-full"></span>
        </div>
        <div class="flex-1 min-w-0">
          <h3 class="text-base font-bold text-slate-900 truncate group-hover:text-indigo-600 transition-colors">
            {{ teacher.name }}
          </h3>
          <p class="text-xs text-slate-500 truncate mb-1">
            {{ teacher.education }}
          </p>
          <div class="flex items-center gap-2">
            <app-star-rating [rating]="teacher.rating" [readonly]="true"></app-star-rating>
            <span class="text-xs font-bold text-slate-700">({{ teacher.totalReviews }} تقييم)</span>
          </div>
        </div>
      </div>

      <!-- Bio snippet -->
      <p class="text-xs text-slate-600 line-clamp-2 mb-4 leading-relaxed">
        {{ teacher.bio }}
      </p>

      <!-- Subjects Badges -->
      <div class="flex flex-wrap gap-1.5 mb-4">
        <span *ngFor="let subj of teacher.subjects" class="px-2.5 py-1 bg-slate-100 text-slate-700 text-xs font-medium rounded-lg">
          {{ subj }}
        </span>
      </div>

      <!-- Footer Info & CTA -->
      <div class="pt-4 border-t border-slate-100 flex items-center justify-between mt-auto">
        <div>
          <span class="text-xs text-slate-400 block">سعر الحصة</span>
          <span class="text-lg font-black text-indigo-600">{{ teacher.hourlyRate }} ج.م</span>
          <span class="text-xs text-slate-500 font-normal"> / {{ teacher.sessionDurationMinutes }} دقيقة</span>
        </div>
        <a [routerLink]="profileLink" class="inline-flex items-center justify-center px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold transition-all shadow-sm hover:shadow-indigo-200">
          عرض البروفايل
        </a>
      </div>
    </div>
  `
})
export class TeacherCardComponent {
  @Input() teacher!: TeacherProfile;
  authService = inject(AuthService);

  get profileLink(): string[] {
    const user = this.authService.currentUser();
    if (user && user.role) {
      const role = user.role.toLowerCase();
      return ['/' + role + '/teachers', this.teacher.id];
    }
    return ['/teachers', this.teacher.id];
  }
}

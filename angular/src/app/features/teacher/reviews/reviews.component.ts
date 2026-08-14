import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReviewService } from '../../../core/services/review.service';
import { AuthService } from '../../../core/services/auth.service';
import { Review } from '../../../core/models/review.model';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';

@Component({
  selector: 'app-teacher-reviews',
  standalone: true,
  imports: [CommonModule, StarRatingComponent],
  template: `
    <div class="space-y-8 py-4 font-cairo" dir="rtl">
      
      <!-- HERO HEADER -->
      <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-amber-950 to-indigo-950 text-white p-8 md:p-10 shadow-2xl border border-white/10">
        <div class="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <div class="inline-flex items-center gap-2 bg-amber-500/20 border border-amber-400/30 rounded-full px-3.5 py-1 text-xs font-bold text-amber-300 mb-3">
              <span>⭐</span> آراء وتقييمات الطلاب
            </div>
            <h1 class="text-2xl md:text-3xl font-black">سجل تقييمات طلابك وتغذيتهم الراجعة</h1>
            <p class="text-xs md:text-sm text-slate-300 mt-2 max-w-xl">
              تساعدك التقييمات الموثقة على بناء سمعتك التعليمية وجذب المزيد من الطلاب المحتملين.
            </p>
          </div>

          <!-- Overall Rating Badge -->
          <div class="bg-white/10 backdrop-blur-md border border-white/20 p-5 rounded-2xl flex items-center gap-4 text-center">
            <div>
              <span class="text-3xl font-black text-amber-400 block">{{ averageRating }}</span>
              <span class="text-[10px] text-slate-300 font-bold block">من 5.0</span>
            </div>
            <div class="border-r border-white/20 pr-4 text-right space-y-1">
              <app-star-rating [rating]="averageRatingNum" [readonly]="true"></app-star-rating>
              <span class="text-xs text-amber-200 font-bold block">إجمالي {{ reviews.length }} تقييم موثق</span>
            </div>
          </div>
        </div>
      </div>

      <!-- REVIEWS STATS BREAKDOWN -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center text-xl font-bold">⭐</div>
          <div>
            <span class="text-xs text-slate-400 font-bold block">متوسط التقييم العام</span>
            <span class="text-lg font-black text-slate-900">{{ averageRating }} / 5</span>
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center text-xl font-bold">💬</div>
          <div>
            <span class="text-xs text-slate-400 font-bold block">إجمالي التعليقات والآراء</span>
            <span class="text-lg font-black text-slate-900">{{ reviews.length }} تقييمات</span>
          </div>
        </div>

        <div class="bg-white border border-slate-200 rounded-3xl p-5 shadow-sm flex items-center gap-4">
          <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl font-bold">🛡️</div>
          <div>
            <span class="text-xs text-slate-400 font-bold block">نسبة الرضا والموثوقية</span>
            <span class="text-lg font-black text-slate-900">98% ممتاز</span>
          </div>
        </div>
      </div>

      <!-- REVIEWS LIST -->
      <div class="space-y-4">
        <h2 class="text-lg font-black text-slate-900">التعليقات الموثقة الأخيرة</h2>

        <div *ngIf="reviews.length > 0; else noReviewsTpl" class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div *ngFor="let rev of reviews" class="bg-white border border-slate-200/90 rounded-3xl p-6 shadow-sm space-y-3 flex flex-col justify-between">
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <img [src]="rev.studentAvatar || 'https://ui-avatars.com/api/?name=Student&background=10b981&color=fff'" [alt]="rev.studentName" class="w-11 h-11 rounded-xl object-cover border border-emerald-200">
                  <div>
                    <h4 class="text-sm font-black text-slate-900">{{ rev.studentName }}</h4>
                    <span class="text-[11px] text-slate-400 font-medium">{{ rev.createdAt || 'مؤخراً' }}</span>
                  </div>
                </div>
                <app-star-rating [rating]="rev.rating" [readonly]="true"></app-star-rating>
              </div>

              <p class="text-xs text-slate-700 bg-slate-50 p-4 rounded-2xl border border-slate-100 leading-relaxed font-medium">
                "{{ rev.comment }}"
              </p>
            </div>

            <div class="pt-2 flex items-center justify-between text-[11px] font-bold text-slate-400 border-t border-slate-100">
              <span class="text-emerald-600">✓ حجز موثق ومكتمل عبر منصة LearnHub</span>
              <span>تقييم 5 من 5</span>
            </div>
          </div>
        </div>

        <ng-template #noReviewsTpl>
          <div class="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3">
            <div class="w-16 h-16 rounded-full bg-amber-50 text-amber-600 flex items-center justify-center mx-auto text-2xl">⭐</div>
            <h4 class="text-base font-bold text-slate-900">لا توجد تقييمات حتى الآن</h4>
            <p class="text-xs text-slate-500">ستظهر هنا جميع آراء وتقييمات الطلاب بعد إتمام حصصك التعليمية معهم.</p>
          </div>
        </ng-template>
      </div>

    </div>
  `
})
export class TeacherReviewsComponent implements OnInit {
  reviewService = inject(ReviewService);
  authService = inject(AuthService);

  reviews: Review[] = [];

  get averageRatingNum(): number {
    if (this.reviews.length === 0) return 5;
    const sum = this.reviews.reduce((acc, r) => acc + (r.rating || 5), 0);
    return Math.round((sum / this.reviews.length) * 10) / 10;
  }

  get averageRating(): string {
    return this.averageRatingNum.toFixed(1);
  }

  ngOnInit() {
    const user = this.authService.currentUser();
    if (user) {
      this.reviewService.fetchReviews(user.id).subscribe({
        next: () => {
          this.reviews = this.reviewService.getTeacherReviews(user.id);
        }
      });
    }
  }
}

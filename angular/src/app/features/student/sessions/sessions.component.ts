import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { SessionService } from '../../../core/services/session.service';
import { ReviewService } from '../../../core/services/review.service';
import { AuthService } from '../../../core/services/auth.service';
import { TutoringSession } from '../../../core/models/session.model';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { CheckoutModalComponent } from '../../../shared/components/checkout-modal/checkout-modal.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-student-sessions',
  standalone: true,
  imports: [CommonModule, FormsModule, StatusBadgeComponent, StarRatingComponent, CheckoutModalComponent],
  template: `
    <div class="space-y-6 sm:space-y-8 py-4 font-cairo text-right dir-rtl" dir="rtl">
      
      <!-- PAGE BANNER & STATS -->
      <div class="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-white/10">
        <!-- Background glows -->
        <div class="absolute top-0 right-0 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div class="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3"></div>

        <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div class="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-bold text-indigo-300 border border-white/10 mb-3">
              <span>📅 جدول المواعيد والحصص المباشرة</span>
            </div>
            <h1 class="text-2xl sm:text-3xl font-black drop-shadow-md">جدول حصصي وجلساتي التعليمية</h1>
            <p class="text-xs sm:text-sm text-slate-300 mt-2 max-w-xl leading-relaxed">
              تابع كافة حصصك القادمة، سداد الرسومات، التذكيرات بالتقويم، وتقييم المعلمين عقب انتهاء الحصة.
            </p>
          </div>

          <!-- Quick Counters -->
          <div class="grid grid-cols-3 gap-3 bg-white/10 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 text-center">
            <div class="px-2">
              <span class="text-xl sm:text-2xl font-black text-amber-400 block">{{ awaitingPaymentCount }}</span>
              <span class="text-[10px] text-slate-300 font-bold block">بانتظار السداد</span>
            </div>
            <div class="px-2 border-r border-l border-white/10">
              <span class="text-xl sm:text-2xl font-black text-emerald-400 block">{{ confirmedCount }}</span>
              <span class="text-[10px] text-slate-300 font-bold block">حصة مؤكدة</span>
            </div>
            <div class="px-2">
              <span class="text-xl sm:text-2xl font-black text-indigo-300 block">{{ completedCount }}</span>
              <span class="text-[10px] text-slate-300 font-bold block">مكتملة</span>
            </div>
          </div>
        </div>
      </div>

      <!-- FILTER TABS NAV -->
      <div class="bg-white p-2 rounded-2xl border border-slate-200/80 shadow-sm flex flex-wrap items-center justify-between gap-2">
        <div class="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto p-1">
          <button 
            (click)="activeTab = 'all'" 
            [class.bg-indigo-600]="activeTab === 'all'" 
            [class.text-white]="activeTab === 'all'" 
            [class.shadow-md]="activeTab === 'all'"
            [class.bg-slate-50]="activeTab !== 'all'"
            [class.text-slate-700]="activeTab !== 'all'"
            class="px-4 py-2.5 rounded-xl text-xs font-black transition-all whitespace-nowrap cursor-pointer"
          >
            📋 جميع الحصص ({{ allSessions.length }})
          </button>

          <button 
            (click)="activeTab = 'upcoming'" 
            [class.bg-indigo-600]="activeTab === 'upcoming'" 
            [class.text-white]="activeTab === 'upcoming'" 
            [class.shadow-md]="activeTab === 'upcoming'"
            [class.bg-slate-50]="activeTab !== 'upcoming'"
            [class.text-slate-700]="activeTab !== 'upcoming'"
            class="px-4 py-2.5 rounded-xl text-xs font-black transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5"
          >
            <span>✨ المؤكدة والقادمة</span>
            <span *ngIf="confirmedCount > 0" class="bg-emerald-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{{ confirmedCount }}</span>
          </button>

          <button 
            (click)="activeTab = 'payment'" 
            [class.bg-indigo-600]="activeTab === 'payment'" 
            [class.text-white]="activeTab === 'payment'" 
            [class.shadow-md]="activeTab === 'payment'"
            [class.bg-slate-50]="activeTab !== 'payment'"
            [class.text-slate-700]="activeTab !== 'payment'"
            class="px-4 py-2.5 rounded-xl text-xs font-black transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5"
          >
            <span>💳 بانتظار السداد</span>
            <span *ngIf="awaitingPaymentCount > 0" class="bg-amber-500 text-white text-[10px] px-1.5 py-0.5 rounded-full">{{ awaitingPaymentCount }}</span>
          </button>

          <button 
            (click)="activeTab = 'completed'" 
            [class.bg-indigo-600]="activeTab === 'completed'" 
            [class.text-white]="activeTab === 'completed'" 
            [class.shadow-md]="activeTab === 'completed'"
            [class.bg-slate-50]="activeTab !== 'completed'"
            [class.text-slate-700]="activeTab !== 'completed'"
            class="px-4 py-2.5 rounded-xl text-xs font-black transition-all whitespace-nowrap cursor-pointer"
          >
            ✅ المكتملة ({{ completedCount }})
          </button>
        </div>
      </div>

      <!-- SESSIONS GRID (Compact & Elegant Layout) -->
      <div *ngIf="filteredSessions.length > 0; else emptyTpl" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        <div *ngFor="let ses of filteredSessions" class="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all space-y-3.5 relative overflow-hidden group flex flex-col justify-between">
          
          <!-- Top Teacher Info & Status Badge -->
          <div class="space-y-3">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-center gap-2.5 cursor-pointer" (click)="goToTeacherProfile(ses.teacherId)">
                <div class="relative flex-shrink-0">
                  <img [src]="ses.teacherAvatar" [alt]="ses.teacherName" class="w-11 h-11 rounded-xl object-cover border border-indigo-100 shadow-xs group-hover:scale-105 transition-transform">
                  <div class="absolute -bottom-1 -left-1 bg-indigo-600 text-white text-[8px] font-bold px-1 rounded shadow-xs">
                    👤
                  </div>
                </div>
                <div>
                  <h4 class="text-sm font-black text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1">{{ ses.subject }}</h4>
                  <span class="text-[11px] text-slate-500 font-bold block">
                    المعلم: <span class="text-indigo-600 font-black">{{ ses.teacherName }}</span>
                  </span>
                </div>
              </div>

              <app-status-badge [status]="ses.status"></app-status-badge>
            </div>

            <!-- Schedule & Details Card Box -->
            <div class="bg-slate-50 border border-slate-200/60 rounded-xl p-3 space-y-2 text-xs">
              <div class="flex items-center gap-2">
                <span class="text-base flex-shrink-0">🗓️</span>
                <div class="truncate">
                  <span class="text-[10px] text-slate-400 font-bold block">موعد الحصة:</span>
                  <span class="font-black text-slate-800 text-xs truncate block">{{ formatArabicSchedule(ses.scheduledAt) }}</span>
                </div>
              </div>

              <div class="pt-2 border-t border-slate-200/50 flex items-center justify-between">
                <span class="text-slate-500 font-bold text-[11px]">
                  ⚡ المدة: <span class="text-slate-900 font-black">{{ ses.durationMinutes }}د</span>
                </span>
                <span class="font-black text-indigo-600 bg-indigo-50/80 px-2.5 py-0.5 rounded-lg border border-indigo-100 text-[11px]">
                  💰 {{ ses.price }} ج.م
                </span>
              </div>
            </div>
          </div>

          <!-- ACTIONS SECTION -->
          <div class="pt-1 space-y-2.5">
            
            <!-- PAY BUTTON IF AWAITING PAYMENT -->
            <button 
              *ngIf="ses.status === 'awaiting_payment'"
              (click)="openCheckout(ses)"
              class="w-full text-center px-4 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-2xl text-xs font-black shadow-lg transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
            >
              <span>💳 سداد قيمة الحصة الآن وتأكيد الحجز ({{ ses.price }} ج.م)</span>
            </button>

            <!-- JOIN MEETING BUTTON IF CONFIRMED OR UPCOMING -->
            <a 
              *ngIf="(ses.status === 'upcoming' || ses.status === 'confirmed' || ses.status === 'in_progress') && ses.meetingUrl" 
              [href]="ses.meetingUrl" 
              target="_blank" 
              class="w-full text-center px-4 py-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-2xl text-xs font-black shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>🎥 انضمام إلى غرفة البث المباشر فوراً</span>
            </a>

            <!-- GOOGLE CALENDAR REMINDER BUTTON -->
            <div *ngIf="ses.status !== 'completed' && ses.status !== 'cancelled'" class="flex items-center gap-2">
              <button 
                (click)="addToGoogleCalendar(ses)" 
                class="flex-1 px-3 py-2.5 bg-slate-100 hover:bg-indigo-50 text-indigo-700 hover:text-indigo-900 border border-slate-200/80 hover:border-indigo-200 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                title="إضافة تذكير في تقويم Google"
              >
                <span>📅 إضافة لتقويم Google</span>
              </button>

              <button 
                (click)="downloadIcs(ses)" 
                class="px-3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200/80 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                title="تنزيل ملف التقويم الهاتف Outlook / Apple"
              >
                <span>📥 .ICS</span>
              </button>
            </div>

            <!-- REVIEW BUTTON IF COMPLETED -->
            <div *ngIf="ses.status === 'completed'" class="w-full flex items-center justify-between gap-3 pt-1">
              <button
                *ngIf="!ses.hasReviewed; else reviewedTpl"
                (click)="openReviewModal(ses)"
                class="w-full py-3 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white rounded-2xl text-xs font-black shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>⭐ + إضافة تقييم ومراجعة موثقة للمعلم</span>
              </button>
              <ng-template #reviewedTpl>
                <div class="w-full text-center py-2.5 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-200 text-xs font-black">
                  ✓ تم تقييم هذا المعلم ونشر انطباعك بنجاح
                </div>
              </ng-template>
            </div>

          </div>

        </div>
      </div>

      <!-- EMPTY STATE -->
      <ng-template #emptyTpl>
        <div class="bg-white rounded-3xl p-12 border border-slate-200/80 text-center space-y-4 shadow-sm">
          <div class="w-16 h-16 rounded-3xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto text-3xl shadow-sm">📅</div>
          <h4 class="text-base font-black text-slate-900">لا توجد حصص في هذا التبويب حالياً</h4>
          <p class="text-xs text-slate-500 max-w-sm mx-auto">تصفح معلمي المنصة أو قم بنشر طلبك الجديد لتبدأ حجز الحصص وتلقي العروض.</p>
        </div>
      </ng-template>

      <!-- CHECKOUT MODAL -->
      <app-checkout-modal 
        [isOpen]="isCheckoutOpen" 
        [session]="selectedSessionForCheckout" 
        (close)="isCheckoutOpen = false" 
        (paymentSuccess)="onPaymentSuccess()"
      ></app-checkout-modal>

      <!-- ADD REVIEW MODAL -->
      <div *ngIf="selectedSessionForReview" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 animate-scale-up border border-slate-100">
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <h3 class="text-base font-black text-slate-900">تقييم المعلم {{ selectedSessionForReview.teacherName }}</h3>
            <button (click)="selectedSessionForReview = null" class="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
          </div>

          <div class="space-y-4">
            <div class="text-center space-y-2">
              <label class="text-xs font-bold text-slate-700 block">حدد التقييم بالنجوم (1 إلى 5)</label>
              <div class="flex justify-center">
                <app-star-rating [rating]="newRating" [readonly]="false" (ratingChange)="newRating = $event"></app-star-rating>
              </div>
            </div>

            <div>
              <label class="text-xs font-bold text-slate-700 block mb-1">تعليقك وانطباعك عن الحصة *</label>
              <textarea [(ngModel)]="newComment" rows="4" placeholder="اكتب رأيك بصراحة لمساعدة الطلاب الآخرين..." class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-amber-500"></textarea>
            </div>
          </div>

          <div class="flex items-center gap-3 pt-2">
            <button (click)="submitReview()" class="flex-1 py-3 bg-amber-500 hover:bg-amber-600 text-white text-xs font-black rounded-xl shadow-md cursor-pointer">
              حفظ ونشر التقييم الموثق
            </button>
            <button (click)="selectedSessionForReview = null" class="px-4 py-3 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl cursor-pointer">
              إلغاء
            </button>
          </div>
        </div>
      </div>

    </div>
  `
})
export class StudentSessionsComponent implements OnInit {
  sessionService = inject(SessionService);
  reviewService = inject(ReviewService);
  authService = inject(AuthService);
  router = inject(Router);

  activeTab: 'all' | 'upcoming' | 'payment' | 'completed' = 'all';

  selectedSessionForReview: TutoringSession | null = null;
  newRating: number = 5;
  newComment: string = '';

  isCheckoutOpen = false;
  selectedSessionForCheckout: TutoringSession | null = null;

  ngOnInit() {
    this.sessionService.fetchSessions().subscribe();
  }

  get allSessions(): TutoringSession[] {
    const user = this.authService.currentUser();
    const list = this.sessionService.getSessions();
    if (!user?.id) return list;
    return list.filter(s => String(s.studentId) === String(user.id));
  }

  get awaitingPaymentCount(): number {
    return this.allSessions.filter(s => s.status === 'awaiting_payment' || s.status === 'pending').length;
  }

  get confirmedCount(): number {
    return this.allSessions.filter(s => s.status === 'confirmed' || s.status === 'upcoming' || s.status === 'in_progress').length;
  }

  get completedCount(): number {
    return this.allSessions.filter(s => s.status === 'completed').length;
  }

  get filteredSessions(): TutoringSession[] {
    const list = this.allSessions;
    if (this.activeTab === 'upcoming') {
      return list.filter(s => s.status === 'upcoming' || s.status === 'confirmed' || s.status === 'in_progress');
    }
    if (this.activeTab === 'payment') {
      return list.filter(s => s.status === 'awaiting_payment' || s.status === 'pending');
    }
    if (this.activeTab === 'completed') {
      return list.filter(s => s.status === 'completed' || s.status === 'cancelled');
    }
    return list;
  }

  goToTeacherProfile(teacherId: string | number) {
    if (!teacherId) return;
    const cleanId = String(teacherId).replace('usr_teacher_', '').replace('t_', '');
    this.router.navigate(['/teachers', cleanId]);
  }

  formatArabicSchedule(dateStr?: string): string {
    if (!dateStr) return 'الموعد يحدد لاحقاً';
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return dateStr;
      
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      };
      return d.toLocaleDateString('ar-EG', options);
    } catch {
      return dateStr;
    }
  }

  addToGoogleCalendar(ses: TutoringSession) {
    try {
      const startDate = ses.scheduledAt ? new Date(ses.scheduledAt) : new Date();
      const validStart = isNaN(startDate.getTime()) ? new Date() : startDate;
      const endDate = new Date(validStart.getTime() + (ses.durationMinutes || 60) * 60000);

      const formatIso = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');
      const startStr = formatIso(validStart);
      const endStr = formatIso(endDate);

      const title = `حصة ${ses.subject} - منصة LearnHub 🎓`;
      const details = `حصة تعليمية موثقة مع المعلم ${ses.teacherName}\nرابط الحصة: ${ses.meetingUrl || 'رابط البث المباشر'}`;
      const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&details=${encodeURIComponent(details)}&dates=${startStr}/${endStr}`;

      window.open(url, '_blank');
    } catch (e) {
      console.error('Error opening Google Calendar:', e);
    }
  }

  downloadIcs(ses: TutoringSession) {
    try {
      const startDate = ses.scheduledAt ? new Date(ses.scheduledAt) : new Date();
      const validStart = isNaN(startDate.getTime()) ? new Date() : startDate;
      const endDate = new Date(validStart.getTime() + (ses.durationMinutes || 60) * 60000);

      const formatIso = (d: Date) => d.toISOString().replace(/-|:|\.\d\d\d/g, '');
      const icsContent = 
`BEGIN:VCALENDAR
VERSION:2.0
PRODID:-//LearnHub//NONSGML v1.0//EN
BEGIN:VEVENT
SUMMARY:حصة ${ses.subject} - LearnHub
DESCRIPTION:حصة تعليمية مع المعلم ${ses.teacherName}\\nرابط البث: ${ses.meetingUrl || ''}
DTSTART:${formatIso(validStart)}
DTEND:${formatIso(endDate)}
END:VEVENT
END:VCALENDAR`;

      const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
      const link = document.createElement('a');
      link.href = window.URL.createObjectURL(blob);
      link.setAttribute('download', `LearnHub-Session-${ses.id}.ics`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error('Error downloading ICS:', e);
    }
  }

  openCheckout(ses: TutoringSession) {
    this.selectedSessionForCheckout = ses;
    this.isCheckoutOpen = true;
  }

  onPaymentSuccess() {
    this.sessionService.fetchSessions().subscribe();
  }

  openReviewModal(ses: TutoringSession) {
    this.selectedSessionForReview = ses;
    this.newRating = 5;
    this.newComment = '';
  }

  submitReview() {
    if (!this.selectedSessionForReview || !this.newComment.trim()) {
      Swal.fire({ icon: 'warning', title: 'تنبيه', text: 'يرجى كتابة تعليقك قبل حلقة التقييم.' });
      return;
    }

    const user = this.authService.currentUser();
    const targetSessionId = this.selectedSessionForReview.id;

    this.reviewService.addReview({
      sessionId: targetSessionId,
      studentId: user?.id || 'usr_student_1',
      studentName: user?.name || 'رحاب كمال',
      studentAvatar: user?.avatar,
      teacherId: this.selectedSessionForReview.teacherId,
      rating: this.newRating,
      comment: this.newComment
    }).subscribe({
      next: () => {
        this.sessionService.markAsReviewed(targetSessionId);
        this.sessionService.fetchSessions().subscribe();
        this.selectedSessionForReview = null;

        Swal.fire({
          icon: 'success',
          title: 'تم نشر التقييم الموثق بنجاح!',
          text: 'شكراً لك على تقييمك الذي يساعد مجتمع الطلاب.',
          confirmButtonColor: '#4c007e'
        });
      },
      error: (err) => {
        console.error('Error submitting review:', err);
        Swal.fire({
          icon: 'error',
          title: 'فشل نشر التقييم ⚠️',
          text: 'حدث خطأ غير متوقع أثناء نشر التقييم، يرجى المحاولة لاحقاً.',
          confirmButtonColor: '#ef4444'
        });
      }
    });
  }
}



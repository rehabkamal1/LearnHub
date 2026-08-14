import { Component, inject, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { SessionService } from '../../../core/services/session.service';
import { BookingService } from '../../../core/services/booking.service';
import { PostService } from '../../../core/services/post.service';
import { PostCardComponent } from '../../../shared/components/post-card/post-card.component';
import { CheckoutModalComponent } from '../../../shared/components/checkout-modal/checkout-modal.component';
import { TutoringSession } from '../../../core/models/session.model';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, PostCardComponent, CheckoutModalComponent],
  template: `
    <div class="space-y-6 md:space-y-8 font-cairo">
      
      <!-- WELCOME BANNER -->
      <div *ngIf="authService.currentUser() as user" class="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 md:p-10 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 border border-white/10">
        
        <div class="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div class="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3"></div>

        <div class="flex flex-col sm:flex-row items-center sm:items-start md:items-center text-center sm:text-right gap-6 relative z-10">
          <div class="relative">
            <img [src]="user.avatar" [alt]="user.name" class="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-4 border-white/10 shadow-xl">
            <div class="absolute -bottom-2 -left-2 bg-emerald-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg border-2 border-indigo-950">
              طالب نشط 🎓
            </div>
          </div>
          <div>
            <h1 class="text-2xl sm:text-3xl md:text-4xl font-black drop-shadow-md">مرحباً بك، {{ user.name }} 👋</h1>
            <p class="text-sm md:text-base text-indigo-200 mt-2 max-w-xl leading-relaxed">
              جاهز للتعلم اليوم؟ تابع حصصك القادمة، مراجعة عروض المعلمين على منشوراتك، والتفاعل مع مجتمع التعلّم.
            </p>
          </div>
        </div>
        
        <div class="relative z-10 w-full md:w-auto flex justify-center gap-3 flex-wrap">
          <a routerLink="/student/posts/create" class="px-6 py-3.5 bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs sm:text-sm font-black rounded-2xl shadow-lg transition-all hover:scale-105 flex items-center gap-2">
            <span>✨</span> نشر طلب درس جديد
          </a>
          <a routerLink="/community" class="px-5 py-3.5 bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-black rounded-2xl border border-white/20 transition-all flex items-center gap-2">
            <span>🌐</span> مجتمع التعلم
          </a>
        </div>
      </div>

      <!-- STATS OVERVIEW CARDS -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div class="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div class="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 font-black text-xl flex items-center justify-center shadow-sm">📝</div>
            <div>
              <span class="text-3xl font-black text-slate-800 tracking-tight">{{ activePostsCount() }}</span>
              <span class="text-xs md:text-sm text-slate-500 font-bold block mt-0.5">منشوراتي المنشورة</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div class="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 font-black text-xl flex items-center justify-center shadow-sm">📅</div>
            <div>
              <span class="text-3xl font-black text-slate-800 tracking-tight">{{ upcomingSessions().length }}</span>
              <span class="text-xs md:text-sm text-slate-500 font-bold block mt-0.5">حصص قادمة مؤكدة</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div class="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 font-black text-xl flex items-center justify-center shadow-sm">✅</div>
            <div>
              <span class="text-3xl font-black text-slate-800 tracking-tight">{{ completedSessions().length }}</span>
              <span class="text-xs md:text-sm text-slate-500 font-bold block mt-0.5">حصص مكتملة</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div class="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 font-black text-xl flex items-center justify-center shadow-sm">🔖</div>
            <div>
              <span class="text-3xl font-black text-slate-800 tracking-tight">{{ postService.savedPostsList().length }}</span>
              <span class="text-xs md:text-sm text-slate-500 font-bold block mt-0.5">محفوظاتي</span>
            </div>
          </div>
        </div>
      </div>

      <!-- UPCOMING SESSIONS WIDGET -->
      <div class="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/60 shadow-sm space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 text-lg">⏰</div>
            <h3 class="text-lg md:text-xl font-black text-slate-900 tracking-tight">جدول الحصص القادمة القريبة</h3>
          </div>
          <a routerLink="/student/sessions" class="inline-flex items-center gap-1.5 px-4 py-2 bg-slate-50 hover:bg-slate-100 text-xs font-bold text-slate-600 rounded-xl transition-colors border border-slate-200/60">
            عرض كافة الحصص ←
          </a>
        </div>

        <div *ngIf="upcomingSessions().length > 0; else noSessionsTpl" class="space-y-4">
          <div *ngFor="let ses of upcomingSessions()" class="group relative bg-white border border-slate-200/80 hover:border-indigo-300 rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 transition-all hover:shadow-md">
            <div class="flex items-center gap-4 relative z-10 w-full sm:w-auto">
              <img [src]="ses.teacherAvatar" [alt]="ses.teacherName" class="w-14 h-14 rounded-2xl object-cover shadow-sm border border-slate-200">
              <div class="flex-1">
                <span class="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-black rounded-lg uppercase tracking-wider mb-1 inline-block">{{ ses.subject }}</span>
                <h4 class="text-sm font-bold text-slate-900 mb-0.5">{{ ses.teacherName }}</h4>
                <p class="text-xs font-bold text-indigo-600 flex items-center gap-1.5">
                  <span>🕒</span> {{ ses.formattedDate || ses.scheduledAt }}
                </p>
              </div>
            </div>
            <div class="flex items-center gap-2">
              <button *ngIf="ses.status === 'awaiting_payment'" (click)="openCheckout(ses)" class="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md transition-all">
                سداد الحصة ومؤكد 💳
              </button>
              <a *ngIf="ses.status === 'confirmed'" [href]="ses.meetingUrl" target="_blank" class="px-6 py-2.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl text-xs font-black shadow-md transition-all">
                انضمام للحصة 🎥
              </a>
            </div>
          </div>
        </div>

        <ng-template #noSessionsTpl>
          <div class="py-8 text-center bg-slate-50/50 rounded-2xl border border-slate-100">
            <p class="text-xs text-slate-500 font-bold">لا توجد حصص قادمة حالياً. يمكنك تصفح دليل المعلمين أو نشر طلب في المجتمع.</p>
          </div>
        </ng-template>
      </div>

      <!-- COMMUNITY FEED HIGHLIGHTS SECTION -->
      <div class="bg-white rounded-3xl p-6 md:p-8 border border-slate-200/60 shadow-sm space-y-6">
        <div class="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 class="text-lg md:text-xl font-black text-slate-900">📢 أحدث منشورات مجتمع التعلم</h3>
            <p class="text-xs text-slate-500 mt-0.5">شروحات المعلمين وطلبات الطلاب الجديدة في مكان واحد</p>
          </div>
          <a routerLink="/community" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl transition-all shadow-xs">
            تصفح المجتمع الكامل ←
          </a>
        </div>

        <div *ngIf="recentPosts().length > 0; else noPostsTpl" class="space-y-6">
          <app-post-card
            *ngFor="let post of recentPosts()"
            [post]="post"
          ></app-post-card>
        </div>

        <ng-template #noPostsTpl>
          <div class="text-center py-8 text-xs text-slate-400">لا توجد منشورات متوفرة بعد.</div>
        </ng-template>
      </div>

      <!-- CHECKOUT MODAL COMPONENT INTEGRATION -->
      <app-checkout-modal
        *ngIf="sessionToPay"
        [session]="sessionToPay"
        (closed)="sessionToPay = null"
        (paidSuccess)="onPaymentCompleted()"
      ></app-checkout-modal>

    </div>
  `
})
export class StudentDashboardComponent implements OnInit {
  authService: AuthService = inject(AuthService);
  sessionService: SessionService = inject(SessionService);
  bookingService: BookingService = inject(BookingService);
  postService: PostService = inject(PostService);

  sessionToPay: TutoringSession | null = null;

  ngOnInit() {
    const user = this.authService.currentUser();
    if (user?.id) {
      this.bookingService.fetchSessions(user.role, user.id).subscribe();
      this.postService.fetchPosts().subscribe();
    } else {
      this.bookingService.fetchSessions().subscribe();
      this.postService.fetchPosts().subscribe();
    }
  }

  upcomingSessions = computed(() => {
    const user = this.authService.currentUser();
    const list = this.bookingService.sessions();
    if (!Array.isArray(list)) return [];
    return list.filter(s => 
      (user?.id ? String(s.studentId) === String(user.id) : true) &&
      (s.status === 'confirmed' || s.status === 'awaiting_payment' || s.status === 'pending' || s.status === 'upcoming')
    );
  });

  completedSessions = computed(() => {
    const user = this.authService.currentUser();
    const list = this.bookingService.sessions();
    if (!Array.isArray(list)) return [];
    return list.filter(s => 
      (user?.id ? String(s.studentId) === String(user.id) : true) &&
      s.status === 'completed'
    );
  });

  activePostsCount = computed(() => {
    const user = this.authService.currentUser();
    const list = this.postService.getPosts();
    if (!user?.id) return 0;
    return list.filter(p => String(p.userId) === String(user.id)).length;
  });

  recentPosts = computed(() => {
    const list = this.postService.getPosts();
    return Array.isArray(list) ? list.slice(0, 3) : [];
  });

  openCheckout(session: TutoringSession) {
    this.sessionToPay = session;
  }

  onPaymentCompleted() {
    this.sessionToPay = null;
    this.bookingService.fetchSessions().subscribe();
  }
}


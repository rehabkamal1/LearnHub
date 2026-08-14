import { Component, inject, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { PostService } from '../../../core/services/post.service';
import { SessionService } from '../../../core/services/session.service';
import { BookingService } from '../../../core/services/booking.service';
import { StudentPost } from '../../../core/models/post.model';
import { PostCardComponent } from '../../../shared/components/post-card/post-card.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-teacher-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, PostCardComponent],
  template: `
    <div class="space-y-6 md:space-y-8 font-cairo">
      
      <!-- WELCOME BANNER -->
      <div *ngIf="authService.currentUser() as user" class="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 md:p-10 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 border border-white/10">
        
        <div class="absolute top-0 left-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 -translate-x-1/3"></div>
        <div class="absolute bottom-0 right-0 w-48 h-48 bg-emerald-500/20 rounded-full blur-3xl translate-y-1/3 translate-x-1/3"></div>

        <div class="flex flex-col sm:flex-row items-center sm:items-start md:items-center text-center sm:text-right gap-6 relative z-10">
          <div class="relative">
            <img [src]="user.avatar" [alt]="user.name" class="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-4 border-white/10 shadow-xl">
            <div class="absolute -bottom-2 -left-2 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg border-2 border-indigo-950 flex items-center gap-1">
              <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span> معلم معتمد 👨‍🏫
            </div>
          </div>
          <div>
            <h1 class="text-2xl sm:text-3xl md:text-4xl font-black drop-shadow-md">أهلاً بك، {{ user.name }} 👋</h1>
            <p class="text-sm md:text-base text-indigo-200 mt-2 max-w-xl leading-relaxed">
              تابع إحصائياتك وأرباحك، وقدم عروضك على طلبات الطلاب الجديدة في سوق التعلم الذكي.
            </p>
          </div>
        </div>
        
        <div class="relative z-10 w-full md:w-auto flex justify-center gap-3 flex-wrap">
          <a routerLink="/community" class="px-6 py-4 bg-emerald-600 hover:bg-emerald-700 text-white text-sm md:text-base font-black rounded-2xl shadow-lg transition-all flex items-center gap-2">
            <span>🌐</span> مجتمع التعلم
          </a>
          <a routerLink="/teacher/session-setup" class="px-6 py-4 bg-white/10 backdrop-blur-md text-white text-sm md:text-base font-black rounded-2xl border border-white/20 shadow-lg transition-all hover:bg-white/20 flex items-center gap-2">
            <span>⚙️</span> إعدادات الحصص
          </a>
        </div>
      </div>

      <!-- STATS GRID -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div class="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div class="absolute top-0 right-0 w-24 h-24 bg-emerald-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 font-black text-xl flex items-center justify-center shadow-sm">💰</div>
            <div>
              <span class="text-xl sm:text-2xl font-black text-slate-800 tracking-tight block">
                {{ wallet() ? wallet()?.availableBalance : 4200 }} ج.م
              </span>
              <span class="text-[10px] text-emerald-700 font-bold block">متاح للسحب 🟢</span>
              <span class="text-[9px] text-amber-700 font-bold block mt-0.5" *ngIf="wallet() && wallet()!.pendingBalance > 0">
                ⌛ {{ wallet()?.pendingBalance }} ج.م رصيد معلق (Pending)
              </span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div class="absolute top-0 right-0 w-24 h-24 bg-indigo-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 font-black text-xl flex items-center justify-center shadow-sm">⭐</div>
            <div>
              <span class="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">4.9/5</span>
              <span class="text-[10px] sm:text-xs text-slate-500 font-bold block mt-0.5">متوسط التقييم الموثق</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div class="absolute top-0 right-0 w-24 h-24 bg-amber-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 font-black text-xl flex items-center justify-center shadow-sm">📩</div>
            <div>
              <span class="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">8</span>
              <span class="text-[10px] sm:text-xs text-slate-500 font-bold block mt-0.5">عروض قدمتها</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
          <div class="absolute top-0 right-0 w-24 h-24 bg-rose-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 font-black text-xl flex items-center justify-center shadow-sm">🎓</div>
            <div>
              <span class="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">{{ completedSessionsCount() }}</span>
              <span class="text-[10px] sm:text-xs text-slate-500 font-bold block mt-0.5">حصة مكتملة</span>
            </div>
          </div>
        </div>
      </div>

      <!-- TEACHER'S UPCOMING SESSIONS WIDGET -->
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/60 shadow-sm space-y-6">
        <div class="flex items-center justify-between border-b border-slate-100 pb-4">
          <h3 class="text-base sm:text-lg font-black text-slate-900 flex items-center gap-2">
            <span>📅</span> جدول الحصص القادمة مع الطلاب
          </h3>
          <span class="text-xs font-bold text-indigo-600">نشط الآن</span>
        </div>

        <div *ngIf="teacherSessions().length > 0; else noTeacherSessionsTpl" class="space-y-3">
          <div *ngFor="let ses of teacherSessions()" class="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <img [src]="ses.studentAvatar || 'https://ui-avatars.com/api/?name=Student&background=4f46e5&color=fff'" class="w-12 h-12 rounded-2xl object-cover border border-slate-200">
              <div>
                <h4 class="text-xs font-black text-slate-900">الطالب: {{ ses.studentName }}</h4>
                <p class="text-[11px] text-slate-500 font-bold mt-0.5">المادة: {{ ses.subject }} | السعر: {{ ses.price }} ج.م</p>
              </div>
            </div>

            <div class="flex items-center gap-4 text-xs">
              <span class="text-indigo-600 font-bold">🕒 {{ ses.formattedDate || ses.scheduledAt }}</span>
              <a [href]="ses.meetingUrl" target="_blank" class="px-5 py-2 bg-slate-900 hover:bg-indigo-600 text-white rounded-xl font-black text-[11px] shadow-sm transition-all">
                بدء الحصة 🎥
              </a>
            </div>
          </div>
        </div>

        <ng-template #noTeacherSessionsTpl>
          <p class="text-xs text-slate-400 font-bold text-center py-4">لا توجد حصص مؤكدة قادمة في جدولك حالياً.</p>
        </ng-template>
      </div>

      <!-- STUDENT POSTS FEED & COMMUNITY WIDGET -->
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/60 shadow-sm space-y-6">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 class="text-lg md:text-xl font-black text-slate-900 font-cairo">طلبات الطلاب المتاحة لتقديم العروض</h3>
            <p class="text-xs text-slate-500 mt-1">قدم عرضك فوراً بالسعر المناسب لك ورسالة توضيحية للطالب</p>
          </div>
          <a routerLink="/community" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl transition-all shadow-xs self-start sm:self-auto">
            تصفح المجتمع الكامل ←
          </a>
        </div>

        <div *ngIf="recentPosts().length > 0; else noPostsTpl" class="space-y-6">
          <app-post-card
            *ngFor="let post of recentPosts()"
            [post]="post"
            (actionClicked)="openSubmitProposalModal(post)"
          ></app-post-card>
        </div>
        
        <ng-template #noPostsTpl>
          <div class="text-center py-8 text-xs text-slate-400">لا توجد منشورات متاحة حالياً.</div>
        </ng-template>
      </div>

      <!-- SUBMIT PROPOSAL MODAL -->
      <div *ngIf="selectedPostForProposal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 class="text-lg font-black text-slate-900">تقديم عرض على طلب {{ selectedPostForProposal.authorName }}</h3>
              <span class="inline-block mt-1 px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-black rounded-lg uppercase">
                المادة: {{ selectedPostForProposal.subjectName || selectedPostForProposal.subject }}
              </span>
            </div>
            <button (click)="selectedPostForProposal = null" class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">✕</button>
          </div>

          <div class="space-y-5 text-xs font-bold">
            <div>
              <label class="block text-slate-700 mb-2">السعر المقترح للحصة (ج.م)</label>
              <input type="number" [(ngModel)]="proposedPrice" class="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3.5 font-bold text-slate-800 outline-none">
            </div>

            <div>
              <label class="block text-slate-700 mb-2">رسالتك للطالب</label>
              <textarea [(ngModel)]="proposalMessage" rows="4" placeholder="اكتب تفاصيل خبرتك وخطة الحصة..." class="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 rounded-xl p-3.5 font-medium text-slate-800 outline-none resize-none"></textarea>
            </div>
          </div>

          <div class="flex items-center gap-3 pt-2 border-t border-slate-100">
            <button (click)="sendProposal()" class="flex-1 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-md transition-all">
              إرسال العرض الآن 🚀
            </button>
            <button (click)="selectedPostForProposal = null" class="px-6 py-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl">
              إلغاء
            </button>
          </div>
        </div>
      </div>

    </div>
  `
})
export class TeacherDashboardComponent implements OnInit {
  authService: AuthService = inject(AuthService);
  postService: PostService = inject(PostService);
  sessionService: SessionService = inject(SessionService);
  bookingService: BookingService = inject(BookingService);

  wallet = this.bookingService.wallet;
  teacherSessions = computed(() => {
    const list = this.bookingService.sessions();
    return Array.isArray(list) ? list.filter(s => s.status === 'confirmed' || s.status === 'in_progress') : [];
  });

  ngOnInit() {
    const user: any = this.authService.currentUser();
    if (user && user.id) {
      this.bookingService.fetchTeacherWallet(user.id).subscribe();
      this.bookingService.fetchSessions().subscribe();
    }
  }

  selectedPostForProposal: StudentPost | null = null;
  proposedPrice: number = 200;
  proposalMessage: string = '';

  completedSessionsCount = computed(() => {
    const list = this.bookingService.sessions();
    return Array.isArray(list) ? list.filter(s => s.status === 'completed').length : 0;
  });

  recentPosts = computed(() => {
    const list = this.postService.getPosts();
    return Array.isArray(list) ? list.slice(0, 3) : [];
  });

  openSubmitProposalModal(post: StudentPost) {
    this.selectedPostForProposal = post;
    this.proposedPrice = post.budgetPerSession || post.budget || 200;
    this.proposalMessage = 'أهلاً بك! أنا متخصص في هذه المادة ومستعد لبدء الجلسات معك وتوفير المتابعة الدورية.';
  }

  sendProposal() {
    if (!this.selectedPostForProposal || !this.proposalMessage.trim()) return;
    const user: any = this.authService.currentUser();
    if (!user || !user.id) return;

    this.postService.submitProposal(this.selectedPostForProposal.id, {
      teacherId: user.id,
      teacherName: user.name,
      teacherAvatar: user.avatar || '',
      proposedPrice: this.proposedPrice,
      message: this.proposalMessage
    }).subscribe({
      next: () => {
        this.selectedPostForProposal = null;
        Swal.fire({
          icon: 'success',
          title: 'تم إرسال عرضك بنجاح!',
          confirmButtonColor: '#4c007e'
        });
      }
    });
  }
}


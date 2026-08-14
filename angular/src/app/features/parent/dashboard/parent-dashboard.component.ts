import { Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { BookingService } from '../../../core/services/booking.service';
import { ParentChildLink, TutoringSession } from '../../../core/models/session.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-parent-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="space-y-6 md:space-y-8 font-cairo max-w-6xl mx-auto" dir="rtl">
      
      <!-- WELCOME BANNER FOR PARENTS -->
      <div *ngIf="authService.currentUser() as user" class="relative overflow-hidden bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 border border-white/10">
        <div class="flex items-center gap-5">
          <div class="w-16 h-16 rounded-2xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-black text-3xl border border-indigo-400/30">
            👨‍👧‍👦
          </div>
          <div>
            <h1 class="text-xl sm:text-2xl md:text-3xl font-black">مرحباً بك، {{ user.name }} (لوحة متابعة ولي الأمر) 👋</h1>
            <p class="text-xs sm:text-sm text-indigo-200 mt-1">تابع حصص أولادك، أداء المعلمين، وقم بإدارة الحجوزات والمستحقات بسهولة.</p>
          </div>
        </div>

        <button (click)="openAddChildModal()" class="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black rounded-2xl shadow-lg transition-all flex items-center gap-2 cursor-pointer">
          <span>➕</span> ربط طفل جديد
        </button>
      </div>

      <!-- PARENT STATS OVERVIEW -->
      <div class="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <div class="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-indigo-100 text-indigo-600 font-black text-xl flex items-center justify-center">👦</div>
            <div>
              <span class="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">{{ children().length }}</span>
              <span class="text-xs text-slate-500 font-bold block mt-0.5">الأبناء المربوطون بالحساب</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 font-black text-xl flex items-center justify-center">📅</div>
            <div>
              <span class="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">{{ activeSessionsCount() }}</span>
              <span class="text-xs text-slate-500 font-bold block mt-0.5">حصص الأبناء القادمة والمؤكدة</span>
            </div>
          </div>
        </div>

        <div class="bg-white rounded-3xl p-5 md:p-6 border border-slate-200/60 shadow-sm hover:shadow-md transition-shadow">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 font-black text-xl flex items-center justify-center">🎓</div>
            <div>
              <span class="text-2xl sm:text-3xl font-black text-slate-800 tracking-tight">{{ completedSessionsCount() }}</span>
              <span class="text-xs text-slate-500 font-bold block mt-0.5">إجمالي الحصص المكتملة</span>
            </div>
          </div>
        </div>
      </div>

      <!-- CHILDREN LIST CARDS -->
      <div class="space-y-4">
        <div class="flex items-center justify-between">
          <h2 class="text-lg font-black text-slate-900 flex items-center gap-2">
            <span>👦</span> قائمة الأبناء المربوطين بالحساب ({{ children().length }})
          </h2>
        </div>

        <div *ngIf="children().length > 0; else noChildrenTpl" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div *ngFor="let child of children()" class="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-3 hover:shadow-md transition-all">
            <div class="flex items-center gap-3">
              <img [src]="child.avatar" [alt]="child.name" class="w-12 h-12 rounded-2xl object-cover border border-slate-200">
              <div>
                <h3 class="text-sm font-black text-slate-900">{{ child.name }}</h3>
                <span class="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
                  {{ child.relationship === 'mother' ? 'أمي' : 'طالب مفعل' }}
                </span>
              </div>
            </div>

            <div class="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <a routerLink="/parent/teachers" class="text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1">
                <span>🔍</span> حجز حصة للطفل
              </a>
              <span class="text-slate-400 font-medium">نشط الآن 🟢</span>
            </div>
          </div>
        </div>

        <ng-template #noChildrenTpl>
          <div class="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-3 shadow-sm">
            <div class="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto text-xl font-black">👨‍👧</div>
            <h4 class="text-sm font-bold text-slate-900">لم تقم بربط حسابات أولادك بعد</h4>
            <p class="text-xs text-slate-500 font-bold max-w-md mx-auto">قم بإضافة البريد الإلكتروني الخاص بطفلك لربط حسابه ومتابعة جدول حصصه وأرباح معلميه أولاً بأول.</p>
            <button (click)="openAddChildModal()" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black">ربط حساب طفل الآن</button>
          </div>
        </ng-template>
      </div>

      <!-- SESSIONS TRACKER FOR PARENTS -->
      <div class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-6">
        <div class="flex items-center justify-between border-b border-slate-100 pb-4">
          <h2 class="text-base font-black text-slate-900 flex items-center gap-2">
            <span>📅</span> جدول حصص الأبناء وجلساتهم الرسمية
          </h2>
          <span class="text-xs font-bold text-slate-400">تحديث لحظي</span>
        </div>

        <div *ngIf="sessions().length > 0; else noSessionsTpl" class="space-y-3">
          <div *ngFor="let session of sessions()" class="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-black text-base">
                📚
              </div>
              <div>
                <h4 class="text-xs font-black text-slate-900">{{ session.subject }}</h4>
                <p class="text-[11px] text-slate-500 font-bold mt-0.5">المعلم: {{ session.teacherName }} | الطالب: {{ session.studentName }}</p>
              </div>
            </div>

            <div class="flex items-center gap-4 text-xs">
              <span class="text-slate-600 font-bold">{{ session.formattedDate || session.scheduledAt }}</span>
              <span [ngClass]="{
                'bg-emerald-100 text-emerald-800 border-emerald-200': session.status === 'confirmed',
                'bg-amber-100 text-amber-800 border-amber-200': session.status === 'awaiting_payment',
                'bg-slate-100 text-slate-700 border-slate-200': session.status === 'completed'
              }" class="px-3 py-1 rounded-full text-[11px] font-black border">
                {{ session.status }}
              </span>
            </div>
          </div>
        </div>

        <ng-template #noSessionsTpl>
          <p class="text-xs text-slate-400 font-bold text-center py-4">لا توجد حصص مسجلة للأبناء حالياً.</p>
        </ng-template>
      </div>

    </div>
  `
})
export class ParentDashboardComponent implements OnInit {
  authService: AuthService = inject(AuthService);
  bookingService: BookingService = inject(BookingService);

  children = computed(() => this.bookingService.children());
  sessions = computed(() => this.bookingService.sessions());

  activeSessionsCount = computed(() => {
    const list = this.bookingService.sessions();
    return Array.isArray(list) ? list.filter(s => s.status === 'confirmed' || s.status === 'awaiting_payment').length : 0;
  });

  completedSessionsCount = computed(() => {
    const list = this.bookingService.sessions();
    return Array.isArray(list) ? list.filter(s => s.status === 'completed').length : 0;
  });

  ngOnInit() {
    const user: any = this.authService.currentUser();
    if (user && user.id) {
      this.bookingService.fetchParentChildren(user.id).subscribe();
      this.bookingService.fetchSessions().subscribe();
    }
  }

  openAddChildModal() {
    const user: any = this.authService.currentUser();
    if (!user || !user.id) return;

    Swal.fire({
      title: 'ربط حساب طفل جديد 👦',
      input: 'email',
      inputLabel: 'أدخل البريد الإلكتروني الخاص بالطالب:',
      inputPlaceholder: 'student@example.com',
      showCancelButton: true,
      confirmButtonText: 'ربط الطالب',
      cancelButtonText: 'إلغاء',
      confirmButtonColor: '#4f46e5'
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.bookingService.addChild(user.id, result.value).subscribe({
          next: () => {
            Swal.fire('تم بنجاح! 🎉', 'تم ربط الطالب بحسابك بصفة ولي أمر.', 'success');
            this.bookingService.fetchParentChildren(user.id).subscribe();
          },
          error: (err: any) => {
            Swal.fire('خطأ', err.error?.message || 'لم يتم العثور على طالب بهذ البريد', 'error');
          }
        });
      }
    });
  }
}


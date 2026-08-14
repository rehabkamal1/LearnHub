import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TeacherService } from '../../../core/services/teacher.service';
import { AuthService } from '../../../core/services/auth.service';
import { TeacherProfile } from '../../../core/models/teacher.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-teacher-session-setup',
  standalone: true,
  imports: [CommonModule, FormsModule],
  styles: [`
    input[type="time"]::-webkit-calendar-picker-indicator { filter: invert(40%) sepia(100%) saturate(400%) hue-rotate(200deg); cursor: pointer; }
    select option { background: #1e293b; color: white; }
    .day-chip input[type="checkbox"] { display: none; }
    .day-chip input:checked + span { background: linear-gradient(135deg, #4c007e, #2a0066); color: white; border-color: #4c007e; box-shadow: 0 4px 15px rgba(76,0,126,0.4); transform: scale(1.05); }
  `],
  template: `
    <div class="max-w-4xl mx-auto space-y-6 md:space-y-8" dir="rtl">

      <!-- ═══ PAGE HERO HEADER ═══ -->
      <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-violet-950 text-white p-8 md:p-12 shadow-2xl border border-white/10">
        
        <!-- Decorative Background Circles -->
        <div class="absolute -top-20 -right-20 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl"></div>
        <div class="absolute -bottom-16 -left-16 w-56 h-56 bg-violet-500/25 rounded-full blur-3xl"></div>
        <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-32 bg-white/5 rounded-full blur-2xl"></div>

        <div class="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div>
            <!-- Step Badge -->
            <div class="inline-flex items-center gap-2 bg-white/10 border border-white/20 backdrop-blur-sm rounded-full px-4 py-1.5 text-xs font-bold text-indigo-200 mb-5">
              <span class="w-2 h-2 rounded-full bg-indigo-400 animate-pulse"></span>
              لوحة إعداد المعلم — متاح للتحديث الآن
            </div>

            <h1 class="text-3xl md:text-4xl font-black font-cairo leading-tight mb-3">
              إعداد وتجهيز الحصص ⚙️
            </h1>
            <p class="text-indigo-200 text-sm md:text-base leading-relaxed max-w-xl">
              حدد أسعارك ومواعيد توفرك وسعة المجموعات — وستظهر بروفايلك محدثاً فوراً في نتائج البحث للطلاب.
            </p>

            <!-- Quick Stats Row -->
            <div class="flex flex-wrap items-center gap-4 mt-6">
              <div class="flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2 text-xs font-bold border border-white/15">
                <span>💰</span>
                <span class="text-white/70">سعرك الحالي:</span>
                <span class="text-indigo-300">{{ profile?.hourlyRate || '—' }} ج.م/ساعة</span>
              </div>
              <div class="flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2 text-xs font-bold border border-white/15">
                <span>📅</span>
                <span class="text-white/70">أيام التدريس:</span>
                <span class="text-indigo-300">{{ profile?.availableDays?.length || 0 }} أيام</span>
              </div>
              <div class="flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2 text-xs font-bold border border-white/15">
                <span>⏰</span>
                <span class="text-white/70">مدة الحصة:</span>
                <span class="text-violet-300">{{ profile?.sessionDurationMinutes || '—' }} دقيقة</span>
              </div>
            </div>
          </div>

          <!-- Illustration Icon -->
          <div class="hidden md:flex flex-shrink-0 w-32 h-32 rounded-3xl bg-white/10 backdrop-blur-sm border border-white/20 items-center justify-center text-7xl shadow-xl">
            🎓
          </div>
        </div>
      </div>

      <!-- ═══ LOADING STATE ═══ -->
      <div *ngIf="!profile" class="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm">
        <div class="w-16 h-16 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin mb-5"></div>
        <p class="text-slate-500 font-bold text-sm">جاري تحميل إعداداتك...</p>
      </div>

      <!-- ═══ MAIN FORM ═══ -->
      <form *ngIf="profile" (ngSubmit)="saveSetup()" class="space-y-6">

        <!-- ─── Section 1: Session Type & Pricing ─── -->
        <div class="bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden">
          
          <!-- Section Header -->
          <div class="flex items-center gap-4 px-6 md:px-8 py-5 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
            <div class="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-lg shadow-md flex-shrink-0">
              💰
            </div>
            <div>
              <h2 class="text-base font-black text-slate-900 font-cairo">نوع الجلسات والتسعير</h2>
              <p class="text-xs text-slate-500 mt-0.5">حدد كيفية تقديم خدمتك وسعرها لكل ساعة تعليمية</p>
            </div>
          </div>

          <div class="p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <!-- Session Type Cards -->
            <div class="md:col-span-2">
              <label class="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-3">نوع الجلسات المقدمة *</label>
              <div class="grid grid-cols-3 gap-3">
                <label *ngFor="let type of sessionTypes" class="relative cursor-pointer group">
                  <input type="radio" [(ngModel)]="profile.sessionType" [value]="type.value" name="sessionType" class="sr-only peer">
                  <span class="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 border-slate-200 bg-slate-50 text-center transition-all duration-200 peer-checked:border-indigo-500 peer-checked:bg-indigo-50 peer-checked:shadow-lg peer-checked:shadow-indigo-100 group-hover:border-indigo-300">
                    <span class="text-2xl">{{ type.emoji }}</span>
                    <span class="text-[11px] font-bold text-slate-700 peer-checked:text-indigo-700 leading-tight">{{ type.label }}</span>
                  </span>
                </label>
              </div>
            </div>

            <!-- Hourly Rate -->
            <div>
              <label class="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-3">سعر الحصة (ج.م) *</label>
              <div class="relative">
                <input type="number" [(ngModel)]="profile.hourlyRate" name="hourlyRate" min="50" max="2000" step="10"
                  class="w-full h-full bg-gradient-to-br from-indigo-50 to-violet-50 border-2 border-indigo-200 focus:border-indigo-500 rounded-2xl p-4 pl-16 text-2xl font-black text-indigo-700 outline-none transition-all focus:ring-4 focus:ring-indigo-100 text-center">
                <span class="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-black text-indigo-400 bg-indigo-100 px-2 py-1 rounded-lg">ج.م</span>
              </div>
              <p class="text-[10px] text-slate-400 text-center mt-2 font-medium">في النطاق 50 – 2,000 ج.م/ساعة</p>
            </div>

          </div>
        </div>

        <!-- ─── Section 2: Duration & Group Capacity ─── -->
        <div class="bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden">
          
          <div class="flex items-center gap-4 px-6 md:px-8 py-5 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
            <div class="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center text-lg shadow-md flex-shrink-0">
              ⏱️
            </div>
            <div>
              <h2 class="text-base font-black text-slate-900 font-cairo">مدة الحصة والسعة</h2>
              <p class="text-xs text-slate-500 mt-0.5">كم تستغرق كل حصة؟ وكم طالب في المجموعة؟</p>
            </div>
          </div>

          <div class="p-6 md:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
            
            <!-- Duration Selector -->
            <div>
              <label class="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-4">مدة الحصة الافتراضية *</label>
              <div class="grid grid-cols-2 gap-3">
                <label *ngFor="let dur of durations" class="relative cursor-pointer group">
                  <input type="radio" [(ngModel)]="profile.sessionDurationMinutes" [value]="dur.value" name="duration" class="sr-only peer">
                  <span class="flex items-center justify-between p-4 rounded-2xl border-2 border-slate-200 bg-slate-50 transition-all duration-200 peer-checked:border-indigo-500 peer-checked:bg-indigo-50 peer-checked:shadow-md peer-checked:shadow-indigo-100 group-hover:border-indigo-300">
                    <span class="text-sm font-black text-slate-800">{{ dur.label }}</span>
                    <span class="text-xs text-slate-400 font-medium">{{ dur.sub }}</span>
                  </span>
                </label>
              </div>
            </div>

            <!-- Group Capacity -->
            <div *ngIf="profile.sessionType !== 'individual'" class="flex flex-col justify-center">
              <label class="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-4">الحد الأقصى لطلاب المجموعة</label>
              <div class="flex items-center gap-4 bg-slate-50 rounded-2xl border-2 border-slate-200 p-4">
                <button type="button" (click)="decrementGroup()" class="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-700 font-black text-xl flex items-center justify-center shadow-sm hover:bg-rose-50 hover:text-rose-600 transition-colors flex-shrink-0">−</button>
                <span class="flex-1 text-center text-4xl font-black text-slate-900">{{ profile.maxGroupStudents }}</span>
                <button type="button" (click)="incrementGroup()" class="w-10 h-10 rounded-xl bg-white border border-slate-200 text-slate-700 font-black text-xl flex items-center justify-center shadow-sm hover:bg-indigo-50 hover:text-indigo-600 transition-colors flex-shrink-0">+</button>
              </div>
              <p class="text-[10px] text-center text-slate-400 mt-2 font-medium">من 2 إلى 20 طالب في المجموعة</p>
            </div>

            <div *ngIf="profile.sessionType === 'individual'" class="flex flex-col items-center justify-center p-8 bg-indigo-50/50 rounded-2xl border-2 border-dashed border-indigo-200 text-center">
              <span class="text-4xl mb-3">👤</span>
              <p class="text-sm font-bold text-indigo-700">جلسات فردية فقط</p>
              <p class="text-xs text-indigo-400 mt-1">لا يوجد حد أقصى للمجموعة في هذا الوضع</p>
            </div>

          </div>
        </div>

        <!-- ─── Section 3: Available Days ─── -->
        <div class="bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden">
          
          <div class="flex items-center gap-4 px-6 md:px-8 py-5 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
            <div class="w-10 h-10 rounded-2xl bg-violet-600 text-white flex items-center justify-center text-lg shadow-md flex-shrink-0">
              📅
            </div>
            <div>
              <h2 class="text-base font-black text-slate-900 font-cairo">الأيام المتاحة للتدريس</h2>
              <p class="text-xs text-slate-500 mt-0.5">اختر أي أيام الأسبوع التي يمكن للطلاب حجز حصص فيها</p>
            </div>
          </div>

          <div class="p-6 md:p-8">
            <div class="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
              <label *ngFor="let day of allDays" class="day-chip cursor-pointer group relative">
                <input type="checkbox" [checked]="isDaySelected(day)" (change)="toggleDay(day)">
                <span class="flex flex-col items-center gap-1.5 p-3.5 rounded-2xl border-2 border-slate-200 bg-slate-50 text-[11px] font-black text-slate-600 transition-all duration-200 hover:border-indigo-300 hover:text-indigo-700 select-none">
                  <span class="text-lg">{{ getDayEmoji(day) }}</span>
                  {{ day }}
                </span>
              </label>
            </div>
            <p class="text-xs text-slate-400 mt-4 font-medium">
              ✅ الأيام المحددة: <span class="text-indigo-600 font-black">{{ (profile.availableDays || []).join('، ') || 'لم يتم الاختيار' }}</span>
            </p>
          </div>
        </div>

        <!-- ─── Section 4: Time Window ─── -->
        <div class="bg-white rounded-3xl border border-slate-200/60 shadow-sm overflow-hidden">
          
          <div class="flex items-center gap-4 px-6 md:px-8 py-5 bg-gradient-to-r from-slate-50 to-white border-b border-slate-100">
            <div class="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center text-lg shadow-md flex-shrink-0">
              🕐
            </div>
            <div>
              <h2 class="text-base font-black text-slate-900 font-cairo">نافذة وقت التوفر اليومي</h2>
              <p class="text-xs text-slate-500 mt-0.5">من أي ساعة إلى أي ساعة تكون متاحاً يومياً للتدريس</p>
            </div>
          </div>

          <div class="p-6 md:p-8">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <div class="group">
                <label class="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-3">من الساعة *</label>
                <div class="relative">
                  <input type="time" [(ngModel)]="profile.availableTimeFrom" name="availableTimeFrom"
                    class="w-full bg-amber-50 border-2 border-amber-200 focus:border-amber-500 rounded-2xl p-4 text-lg font-black text-amber-800 outline-none transition-all focus:ring-4 focus:ring-amber-100 text-center ltr">
                  <span class="absolute right-4 top-1/2 -translate-y-1/2 text-amber-400 font-bold text-xs bg-amber-100 px-2 py-1 rounded-lg">بداية</span>
                </div>
              </div>

              <div class="group">
                <label class="block text-xs font-extrabold text-slate-600 uppercase tracking-wider mb-3">حتى الساعة *</label>
                <div class="relative">
                  <input type="time" [(ngModel)]="profile.availableTimeTo" name="availableTimeTo"
                    class="w-full bg-amber-50 border-2 border-amber-200 focus:border-amber-500 rounded-2xl p-4 text-lg font-black text-amber-800 outline-none transition-all focus:ring-4 focus:ring-amber-100 text-center ltr">
                  <span class="absolute right-4 top-1/2 -translate-y-1/2 text-amber-400 font-bold text-xs bg-amber-100 px-2 py-1 rounded-lg">نهاية</span>
                </div>
              </div>

            </div>

            <!-- Visual Time Bar -->
            <div *ngIf="profile.availableTimeFrom && profile.availableTimeTo" class="mt-6 p-4 bg-slate-50 rounded-2xl border border-slate-100">
              <p class="text-xs text-slate-500 font-bold mb-2 text-center">نافذة التوفر المرئية</p>
              <div class="flex items-center gap-3">
                <span class="text-xs font-black text-slate-700 flex-shrink-0">{{ profile.availableTimeFrom }}</span>
                <div class="flex-1 h-3 bg-slate-200 rounded-full overflow-hidden">
                  <div class="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full" [style.width]="getTimeBarWidth()"></div>
                </div>
                <span class="text-xs font-black text-slate-700 flex-shrink-0">{{ profile.availableTimeTo }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- ─── Save Button ─── -->
        <div class="flex flex-col sm:flex-row items-center gap-4 justify-between bg-white rounded-3xl p-6 md:p-8 border border-slate-200/60 shadow-sm">
          <div class="text-center sm:text-right">
            <p class="text-sm font-bold text-slate-800">جاهز لحفظ إعداداتك؟</p>
            <p class="text-xs text-slate-500 mt-0.5">سيتم تطبيق التغييرات فوراً على بروفايلك في دليل المعلمين</p>
          </div>
          <button type="submit"
            class="group relative px-10 py-4 bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 hover:from-indigo-500 hover:via-indigo-600 hover:to-violet-600 text-white font-black text-base rounded-2xl shadow-xl shadow-indigo-300 transition-all hover:scale-105 hover:-translate-y-0.5 active:scale-100 overflow-hidden w-full sm:w-auto">
            <span class="relative z-10 flex items-center justify-center gap-2">
              <span>💾</span> حفظ إعدادات الحصص
            </span>
            <div class="absolute inset-0 bg-white/10 translate-x-full group-hover:translate-x-0 transition-transform duration-300 ease-out"></div>
          </button>
        </div>

      </form>
    </div>
  `
})
export class TeacherSessionSetupComponent implements OnInit {
  teacherService = inject(TeacherService);
  authService = inject(AuthService);
  profile: TeacherProfile | undefined;

  allDays: string[] = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

  sessionTypes = [
    { value: 'individual', label: 'فردي (1-on-1)', emoji: '👤' },
    { value: 'group',      label: 'مجموعات فقط',  emoji: '👥' },
    { value: 'both',       label: 'فردي ومجموعات', emoji: '🔄' },
  ];

  durations = [
    { value: 45,  label: '45 دقيقة',  sub: '¾ ساعة' },
    { value: 60,  label: '60 دقيقة',  sub: 'ساعة كاملة' },
    { value: 90,  label: '90 دقيقة',  sub: 'ساعة ونص' },
    { value: 120, label: '120 دقيقة', sub: 'ساعتان' },
  ];

  ngOnInit() {
    const user = this.authService.currentUser();
    if (user) {
      this.teacherService.getTeacherByUserId(user.id).subscribe(profile => {
        this.profile = profile;
        if (this.profile && !this.profile.availableDays) {
          this.profile.availableDays = [];
        }
        if (this.profile && !this.profile.maxGroupStudents) {
          this.profile.maxGroupStudents = 5;
        }
      });
    }
  }

  getDayEmoji(day: string): string {
    const emojis: Record<string, string> = {
      'السبت': '⑥', 'الأحد': '①', 'الإثنين': '②',
      'الثلاثاء': '③', 'الأربعاء': '④', 'الخميس': '⑤', 'الجمعة': '🕌'
    };
    return emojis[day] || '📅';
  }

  isDaySelected(day: string): boolean {
    return this.profile?.availableDays?.includes(day) || false;
  }

  toggleDay(day: string) {
    if (!this.profile) return;
    if (!this.profile.availableDays) this.profile.availableDays = [];
    if (this.isDaySelected(day)) {
      this.profile.availableDays = this.profile.availableDays.filter(d => d !== day);
    } else {
      this.profile.availableDays.push(day);
    }
  }

  incrementGroup() {
    if (this.profile && (this.profile.maxGroupStudents ?? 0) < 20) this.profile.maxGroupStudents = (this.profile.maxGroupStudents ?? 0) + 1;
  }

  decrementGroup() {
    if (this.profile && (this.profile.maxGroupStudents ?? 0) > 2) this.profile.maxGroupStudents = (this.profile.maxGroupStudents ?? 0) - 1;
  }

  getTimeBarWidth(): string {
    if (!this.profile?.availableTimeFrom || !this.profile?.availableTimeTo) return '0%';
    const toMinutes = (t: string) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + m;
    };
    const from = toMinutes(this.profile.availableTimeFrom);
    const to = toMinutes(this.profile.availableTimeTo);
    const total = 24 * 60;
    return Math.max(0, Math.min(100, ((to - from) / total) * 100)).toFixed(1) + '%';
  }

  saveSetup() {
    if (this.profile) {
      this.teacherService.updateProfile(this.profile).subscribe({
        next: () => {
          Swal.fire({
            icon: 'success',
            title: 'تم الحفظ بنجاح! 🎉',
            text: 'سيتم تطبيق أسعارك ومواعيدك المتاحة فوراً في بروفايلك ودليل المعلمين.',
            confirmButtonColor: '#4c007e',
            confirmButtonText: 'ممتاز!'
          });
        },
        error: () => {
          Swal.fire({
            icon: 'error',
            title: 'فشل الحفظ ⚠️',
            text: 'حدث خطأ غير متوقع. يرجى المحاولة مجدداً.',
            confirmButtonColor: '#ef4444'
          });
        }
      });
    }
  }
}

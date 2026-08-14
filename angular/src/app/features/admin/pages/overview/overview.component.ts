import { Component, inject, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../../../core/services/auth.service';
import { TeacherService } from '../../../../core/services/teacher.service';
import { AdvertisementService } from '../../../../core/services/advertisement.service';
import { SessionService } from '../../../../core/services/session.service';
import { environment } from '../../../../../environments/environment';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'parent' | 'admin';
  phone?: string;
  avatar?: string;
  created_at?: string;
}

@Component({
  selector: 'app-admin-overview',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <div class="space-y-6 md:space-y-8 font-cairo text-right" dir="rtl">
      
      <!-- WELCOME BANNER -->
      <div *ngIf="authService.currentUser() as user" class="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-purple-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 border border-white/10">
        <div class="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div class="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3"></div>

        <div class="flex flex-col sm:flex-row items-center sm:items-start md:items-center text-center sm:text-right gap-5 relative z-10">
          <div class="relative">
            <img [src]="user.avatar" [alt]="user.name" class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white/20 shadow-xl" width="80" height="80">
            <div class="absolute -bottom-2 -left-2 bg-amber-400 text-slate-900 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-lg border border-slate-900 flex items-center gap-1">
              👑 أدمن النظام
            </div>
          </div>
          <div>
            <h1 class="text-xl sm:text-2xl md:text-3xl font-black drop-shadow-md">إحصائيات وخلاصة النظام</h1>
            <p class="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl leading-relaxed">
              نظرة عامة شمولية على مقاييس أداء المنصة، أعداد المستخدمين، الجلسات، والمعلمين الموثقين.
            </p>
          </div>
        </div>

        <div class="flex items-center gap-3 relative z-10">
          <a routerLink="/admin/users" class="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-black shadow-lg transition-all flex items-center gap-2 cursor-pointer">
            <span>👥 إدارة المستخدمين</span>
          </a>
        </div>
      </div>

      <!-- PAGE SUB-NAVIGATION BAR -->
      <div class="bg-white rounded-2xl p-2 border border-slate-200/80 shadow-sm flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <a routerLink="/admin/dashboard" routerLinkActive="bg-purple-950 text-white shadow-sm" [routerLinkActiveOptions]="{exact: true}" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📊 الإحصائيات العامة</span>
        </a>
        <a routerLink="/admin/users" routerLinkActive="bg-purple-950 text-white shadow-sm" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>👥 المستخدمون</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">{{ usersList().length }}</span>
        </a>
        <a routerLink="/admin/teachers" routerLinkActive="bg-purple-950 text-white shadow-sm" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>🛡️ المعلمون والتوثيق</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">{{ allTeachers().length }}</span>
        </a>
        <a routerLink="/admin/sessions" routerLinkActive="bg-purple-950 text-white shadow-sm" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📅 الحصص والجلسات</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">{{ totalSessionsCount() }}</span>
        </a>
        <a routerLink="/admin/posts" routerLinkActive="bg-purple-950 text-white shadow-sm" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📝 الطلبات والمنشورات</span>
        </a>
        <a routerLink="/admin/ads" routerLinkActive="bg-purple-950 text-white shadow-sm" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📢 الإعلانات</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">{{ allAds().length }}</span>
        </a>
      </div>

      <!-- STATS OVERVIEW CARDS -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <a routerLink="/admin/users" class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 font-black text-xl flex items-center justify-center">👥</div>
            <div>
              <span class="text-2xl font-black text-slate-900 tracking-tight">{{ usersList().length }}</span>
              <span class="text-xs text-slate-500 font-bold block mt-0.5">إجمالي المستخدمين</span>
            </div>
          </div>
        </a>

        <a routerLink="/admin/teachers" class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 font-black text-xl flex items-center justify-center">🛡️</div>
            <div>
              <span class="text-2xl font-black text-slate-900 tracking-tight">{{ verifiedTeachersCount() }} / {{ allTeachers().length }}</span>
              <span class="text-xs text-slate-500 font-bold block mt-0.5">معلمين موثقين</span>
            </div>
          </div>
        </a>

        <a routerLink="/admin/sessions" class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 font-black text-xl flex items-center justify-center">📅</div>
            <div>
              <span class="text-2xl font-black text-slate-900 tracking-tight">{{ totalSessionsCount() }}</span>
              <span class="text-xs text-slate-500 font-bold block mt-0.5">حجوزات الحصص</span>
            </div>
          </div>
        </a>

        <a routerLink="/admin/ads" class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm hover:shadow-md transition-all relative overflow-hidden group">
          <div class="flex items-center gap-4">
            <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 font-black text-xl flex items-center justify-center">📢</div>
            <div>
              <span class="text-2xl font-black text-slate-900 tracking-tight">{{ allAds().length }}</span>
              <span class="text-xs text-slate-500 font-bold block mt-0.5">إعلانات نشطة</span>
            </div>
          </div>
        </a>
      </div>

      <!-- QUICK ACTIONS & RECENT USERS -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <h3 class="text-base font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <span>⚡ روابط الانتقال السريع للإدارات</span>
          </h3>
          <div class="grid grid-cols-2 gap-3">
            <a routerLink="/admin/users" class="p-3.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 rounded-xl text-xs font-bold transition-all flex items-center gap-2">
              <span>👥 إدارة المستخدمين</span>
            </a>
            <a routerLink="/admin/teachers" class="p-3.5 bg-purple-50 hover:bg-purple-100 text-purple-900 rounded-xl text-xs font-bold transition-all flex items-center gap-2">
              <span>🛡️ توثيق المعلمين</span>
            </a>
            <a routerLink="/admin/sessions" class="p-3.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 rounded-xl text-xs font-bold transition-all flex items-center gap-2">
              <span>📅 متابعة الجلسات</span>
            </a>
            <a routerLink="/admin/ads" class="p-3.5 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-xl text-xs font-bold transition-all flex items-center gap-2">
              <span>📢 إدارة الإعلانات</span>
            </a>
          </div>
        </div>

        <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
          <h3 class="text-base font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center justify-between">
            <span>🕒 أحدث المسجلين للنظام</span>
            <a routerLink="/admin/users" class="text-xs text-indigo-600 font-bold hover:underline">عرض الكل ←</a>
          </h3>
          <div class="space-y-3">
            <div *ngFor="let u of usersList().slice(0, 4)" class="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
              <div class="flex items-center gap-3">
                <img [src]="u.avatar" [alt]="u.name" class="w-9 h-9 rounded-xl object-cover border border-slate-200" width="36" height="36" loading="lazy">
                <div>
                  <span class="text-xs font-black text-slate-900 block">{{ u.name }}</span>
                  <span class="text-[10px] text-slate-400 font-mono">{{ u.email }}</span>
                </div>
              </div>
              <span class="px-2.5 py-0.5 rounded-lg text-[10px] font-black border"
                [ngClass]="{
                  'bg-indigo-50 text-indigo-700 border-indigo-100': u.role === 'teacher',
                  'bg-emerald-50 text-emerald-700 border-emerald-100': u.role === 'student',
                  'bg-amber-50 text-amber-700 border-amber-100': u.role === 'parent',
                  'bg-purple-50 text-purple-700 border-purple-100': u.role === 'admin'
                }">
                {{ u.role }}
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  `
})
export class AdminOverviewComponent implements OnInit {
  authService = inject(AuthService);
  teacherService = inject(TeacherService);
  adService = inject(AdvertisementService);
  sessionService = inject(SessionService);
  http = inject(HttpClient);

  private apiUrl = environment.apiUrl || 'http://localhost:8000/api';
  usersList = signal<AdminUser[]>([]);

  ngOnInit() {
    this.fetchUsers();
  }

  fetchUsers() {
    this.http.get<any>(`${this.apiUrl}/admin/users`).subscribe({
      next: (res) => {
        if (res?.success && Array.isArray(res.data)) {
          this.usersList.set(res.data);
        }
      }
    });
  }

  allTeachers = computed(() => this.teacherService.getTeachers() || []);
  verifiedTeachersCount = computed(() => this.allTeachers().filter(t => t.isVerified).length);
  totalSessionsCount = computed(() => (this.sessionService.getSessions() || []).length);
  allAds = computed(() => this.adService.getAllAds() || []);
}

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <!-- Mobile Bottom Navigation Bar -->
    <nav class="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-t border-slate-200/90 shadow-2xl px-2 py-1.5 font-cairo" dir="rtl">
      <div class="flex items-center justify-around relative">
        
        <!-- Tab 1: Dashboard -->
        <a
          [routerLink]="dashboardRoute"
          routerLinkActive="text-indigo-600 font-extrabold"
          [routerLinkActiveOptions]="{exact: true}"
          class="flex flex-col items-center gap-0.5 text-slate-500 hover:text-indigo-600 transition-colors py-1 px-2 text-[10px] font-bold"
        >
          <span class="text-lg">🏠</span>
          <span>الرئيسية</span>
        </a>

        <!-- Tab 2: Messages -->
        <a
          [routerLink]="messagesRoute"
          routerLinkActive="text-indigo-600 font-extrabold"
          class="flex flex-col items-center gap-0.5 text-slate-500 hover:text-indigo-600 transition-colors py-1 px-2 text-[10px] font-bold relative"
        >
          <span class="text-lg">💬</span>
          <span>الرسائل</span>
        </a>

        <!-- Center Floating Action Button -->
        <a
          [routerLink]="centerActionRoute"
          class="flex flex-col items-center justify-center -mt-5 group"
        >
          <div class="w-13 h-13 rounded-full bg-gradient-to-tr from-indigo-600 via-indigo-700 to-blue-600 text-white flex items-center justify-center shadow-lg shadow-indigo-300 ring-4 ring-white active:scale-95 transition-transform text-xl">
            ＋
          </div>
          <span class="text-[9px] font-black text-indigo-700 mt-0.5">{{ centerActionLabel }}</span>
        </a>

        <!-- Tab 3: Teachers Directory -->
        <a
          [routerLink]="teachersRoute"
          routerLinkActive="text-indigo-600 font-extrabold"
          class="flex flex-col items-center gap-0.5 text-slate-500 hover:text-indigo-600 transition-colors py-1 px-2 text-[10px] font-bold"
        >
          <span class="text-lg">🔍</span>
          <span>المدرسين</span>
        </a>

        <!-- Tab 4: Profile / Sessions -->
        <a
          [routerLink]="fourthTabRoute"
          routerLinkActive="text-indigo-600 font-extrabold"
          class="flex flex-col items-center gap-0.5 text-slate-500 hover:text-indigo-600 transition-colors py-1 px-2 text-[10px] font-bold"
        >
          <span class="text-lg">📅</span>
          <span>{{ fourthTabLabel }}</span>
        </a>

      </div>
    </nav>
  `
})
export class BottomNavComponent implements OnInit {
  authService = inject(AuthService);

  dashboardRoute = '/student/dashboard';
  messagesRoute = '/student/messages';
  teachersRoute = '/student/teachers';
  centerActionRoute = '/student/posts/create';
  centerActionLabel = 'طلب حصة';
  fourthTabRoute = '/student/sessions';
  fourthTabLabel = 'حصصي';

  ngOnInit() {
    const role = (this.authService.currentUser()?.role || 'student').toLowerCase();
    this.dashboardRoute = `/${role}/dashboard`;
    this.messagesRoute = `/${role}/messages`;
    this.teachersRoute = `/${role}/teachers`;

    if (role === 'teacher') {
      this.centerActionRoute = '/teacher/session-setup';
      this.centerActionLabel = 'إعداد الحصة';
      this.fourthTabRoute = '/teacher/proposals';
      this.fourthTabLabel = 'العروض';
    } else {
      this.centerActionRoute = '/student/posts/create';
      this.centerActionLabel = 'طلب حصة';
      this.fourthTabRoute = '/student/sessions';
      this.fourthTabLabel = 'حصصي';
    }
  }
}

import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';
import { UserRole } from '../../../core/models/user.model';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <header class="sticky top-0 z-50 w-full bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-sm transition-all font-cairo">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        
        <!-- Right Side: Brand Logo -->
        <div class="flex items-center gap-3">
          <a routerLink="/" class="flex items-center gap-2 group">
            <img src="/logo3.png" alt="Easy Learn Logo" class="h-9 sm:h-11 w-auto object-contain transition-transform group-hover:scale-105">
            <img src="/projectname.png" alt="Easy Learn" class="h-6 sm:h-7 w-auto object-contain">
          </a>
        </div>

        <!-- Center: Navigation Links -->
        <nav class="hidden md:flex items-center gap-7 text-xs font-extrabold text-slate-600">
          <a routerLink="/" routerLinkActive="text-indigo-600" [routerLinkActiveOptions]="{exact: true}" class="hover:text-indigo-600 transition-colors">الرئيسية</a>
          <a routerLink="/teachers" routerLinkActive="text-indigo-600" class="hover:text-indigo-600 transition-colors">المدرسين</a>
          <a routerLink="/" fragment="how-it-works" class="hover:text-indigo-600 transition-colors">كيف تعمل المنصة</a>
          <a routerLink="/teachers" class="hover:text-indigo-600 transition-colors">المواد الدراسية</a>
        </nav>

        <!-- Left Side: Actions & Auth Buttons -->
        <div class="flex items-center gap-2.5">
          

          <!-- Language Switcher -->
          <button (click)="toggleLanguage()" class="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200/70 text-slate-700 rounded-xl text-xs font-extrabold transition-colors border border-slate-200">
            {{ currentLang === 'ar' ? 'English' : 'عربي' }}
          </button>

          <!-- Notification Bell Icon Button -->
          <a *ngIf="authService.currentUser()" [routerLink]="getNotificationsRoute(authService.currentUser()?.role)" class="relative p-2 text-slate-600 hover:text-indigo-600 hover:bg-slate-100 rounded-xl transition-colors text-base" title="الإشعارات">
            🔔
            <span *ngIf="notificationService.unreadCount() > 0" class="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center border border-white">
              {{ notificationService.unreadCount() }}
            </span>
          </a>

          <!-- User Menu (If Logged In) -->
          <div *ngIf="authService.currentUser() as user; else guestTpl" class="flex items-center gap-2">
            <a [routerLink]="getDashboardRoute(user.role)" class="flex items-center gap-2 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/60 text-indigo-900 px-3 py-1.5 rounded-xl transition-all shadow-sm">
              <img [src]="user.avatar" [alt]="user.name" class="w-7 h-7 rounded-full object-cover border border-indigo-300">
              <span class="hidden sm:inline-block text-xs font-bold">{{ user.name }}</span>
            </a>

            <button (click)="logout()" title="تسجيل الخروج" class="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors text-xs font-bold">
              🚪
            </button>
          </div>

          <!-- Guest Buttons (If NOT Logged In) -->
          <ng-template #guestTpl>
            <div class="flex items-center gap-2">
              <a routerLink="/auth/login" class="hidden sm:inline-block px-3 py-2 text-slate-700 hover:text-indigo-600 rounded-xl text-xs font-extrabold transition-all">
                تسجيل الدخول
              </a>
              <a routerLink="/auth/register" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-md shadow-indigo-200 transition-all hover:scale-105 flex items-center gap-1.5">
                <span>ابدأ الآن</span>
                <span class="text-sm">🚀</span>
              </a>
            </div>
          </ng-template>

        </div>

      </div>
    </header>
  `
})
export class NavbarComponent {
  authService = inject(AuthService);
  notificationService = inject(NotificationService);
  currentLang: 'ar' | 'en' = 'ar';

  toggleLanguage() {
    this.currentLang = this.currentLang === 'ar' ? 'en' : 'ar';
  }

  logout() {
    this.authService.logout();
  }

  getDashboardRoute(role: UserRole): string {
    switch (role) {
      case 'student': return '/student/dashboard';
      case 'teacher': return '/teacher/dashboard';
      case 'parent': return '/parent/dashboard';
      case 'admin': return '/admin/dashboard';
      default: return '/teacher/dashboard';
    }
  }

  getNotificationsRoute(role?: UserRole): string {
    if (role === 'teacher') return '/teacher/notifications';
    if (role === 'parent') return '/parent/notifications';
    if (role === 'admin') return '/admin/notifications';
    return '/student/notifications';
  }
}


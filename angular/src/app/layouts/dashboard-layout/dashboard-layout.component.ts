import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink } from '@angular/router';
import { SidebarComponent } from '../components/sidebar/sidebar.component';
import { BottomNavComponent } from '../components/bottom-nav/bottom-nav.component';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, SidebarComponent, BottomNavComponent],
  template: `
    <div class="min-h-screen flex bg-slate-100 font-cairo" dir="rtl">

      <!-- ═══ SIDEBAR (Desktop / Mobile Drawer) ═══ -->
      <app-sidebar [isOpen]="isMobileMenuOpen" (closeDrawer)="isMobileMenuOpen = false"></app-sidebar>

      <!-- ═══ RIGHT COLUMN: Top Header + Page Content ═══ -->
      <div class="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">

        <!-- Top Dashboard Header Bar (Desktop) -->
        <header class="hidden md:flex sticky top-0 z-30 flex-shrink-0 items-center justify-between bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-3 shadow-sm">

          <!-- Page Title area -->
          <div class="flex items-center gap-3">
            <a routerLink="/" class="flex items-center gap-1.5 opacity-70 hover:opacity-100 transition-opacity">
              <img src="/logo3.png" alt="Logo" style="height: 28px;" class="w-auto object-contain">
              <img src="/projectname.png" alt="Easy Learn" style="height: 18px;" class="w-auto object-contain">
            </a>
            <span class="text-slate-300 text-lg">/</span>
            <span class="text-xs font-bold text-slate-500">لوحة التحكم</span>
          </div>

          <!-- Right: Notification Bell + Quick Actions -->
          <div *ngIf="authService.currentUser() as user" class="flex items-center gap-3">
            <!-- Notification Bell Link -->
            <a [routerLink]="getNotificationsRoute(user.role)" title="مركز الإشعارات" class="relative w-9 h-9 rounded-xl bg-slate-100 hover:bg-indigo-50 flex items-center justify-center text-slate-600 transition-colors">
              🔔
              <span *ngIf="notificationService.unreadCount() > 0" class="absolute -top-1 -right-1 px-1.5 py-0.5 bg-indigo-600 text-white font-extrabold text-[9px] rounded-full ring-2 ring-white animate-pulse">
                {{ notificationService.unreadCount() }}
              </span>
            </a>

            <!-- User Chip -->
            <div class="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5">
              <img [src]="user.avatar" [alt]="user.name" class="w-7 h-7 rounded-lg object-cover border border-slate-200">
              <div class="hidden sm:block">
                <p class="text-[11px] font-black text-slate-800 leading-tight">{{ user.name }}</p>
                <p class="text-[9px] font-bold text-indigo-600 leading-tight">{{ getRoleAr(user.role) }}</p>
              </div>
            </div>
          </div>
        </header>


        <!-- Mobile Header -->
        <header *ngIf="authService.currentUser() as user"
          class="md:hidden flex-shrink-0 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 py-2.5 flex items-center justify-between shadow-xs z-30">
          <div class="flex items-center gap-2.5">
            <img [src]="user.avatar" [alt]="user.name" class="w-9 h-9 rounded-xl object-cover border border-indigo-100">
            <div>
              <span class="text-[9px] font-bold text-slate-400 block leading-tight">مرحباً 👋</span>
              <h3 class="text-xs font-black text-slate-900 leading-tight">{{ user.name }}</h3>
            </div>
          </div>
          <div class="flex items-center gap-2">
            <!-- Mobile Menu Toggle Button (☰) -->
            <button (click)="isMobileMenuOpen = true" class="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center text-slate-700 text-base hover:bg-slate-200 transition-colors">
              ☰
            </button>
            <button class="w-8 h-8 rounded-xl bg-slate-100 flex items-center justify-center relative text-sm">
              🔔
              <span class="absolute top-1 right-1 w-2 h-2 bg-indigo-600 rounded-full animate-ping"></span>
            </button>
            <a routerLink="/" class="flex items-center gap-1.5">
              <img src="/logo3.png" alt="Logo" style="height: 20px;" class="w-auto object-contain">
              <img src="/projectname.png" alt="Easy Learn" style="height: 14px;" class="w-auto object-contain">
            </a>
          </div>
        </header>

        <!-- ═══ PAGE CONTENT CONTAINER ═══ -->
        <main class="flex-1 p-2 sm:p-5 lg:p-8 pb-16 md:pb-6 overflow-y-auto min-w-0">
          <router-outlet></router-outlet>
        </main>

      </div>

      <!-- Mobile Bottom Navigation -->
      <app-bottom-nav></app-bottom-nav>

    </div>
  `
})
export class DashboardLayoutComponent {
  authService = inject(AuthService);
  notificationService = inject(NotificationService);
  isMobileMenuOpen = false;

  getNotificationsRoute(role?: string): string {
    const r = (role || 'student').toLowerCase();
    return `/${r}/notifications`;
  }

  getRoleAr(role?: string): string {
    switch (role) {
      case 'student': return 'طالب';
      case 'teacher': return 'معلم معتمد';
      case 'parent': return 'ولي أمر';
      case 'admin': return 'مسؤول النظام';
      default: return 'مستخدم';
    }
  }

  logout() {
    this.authService.logout();
    window.location.href = '/';
  }
}


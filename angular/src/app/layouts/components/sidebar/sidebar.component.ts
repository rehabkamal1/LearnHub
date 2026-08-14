import { Component, inject, OnInit, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

interface NavItem {
  label: string;
  route: string;
  emoji: string;
}

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  styles: [`
    :host { display: contents; }

    /* ── Base ── */
    .sidebar {
      background: #ffffff;
      border-left: 1px solid #e2e8f0;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.02);
    }

    /* ── Floating glow blob ── */
    @keyframes blobDrift {
      0%,100% { transform: translate(0,0) scale(1); opacity:.04; }
      50%      { transform: translate(-10px,15px) scale(1.15); opacity:.08; }
    }
    .glow-blob { animation: blobDrift 9s ease-in-out infinite; }

    /* ── Logo ring rotation ── */
    @keyframes spin { to { transform: rotate(360deg); } }
    .spin-ring { animation: spin 8s linear infinite; }

    /* ── Nav item ── */
    .nav-item {
      transition: all .2s cubic-bezier(.4,0,.2,1);
      position: relative;
      overflow: hidden;
    }
    .nav-item:hover {
      background: rgba(168,85,247,.04);
      color: #1e293b;
      transform: translateX(-3px);
    }
    .nav-item:active { transform: translateX(-3px) scale(.98); }

    /* ── Active state ── */
    .nav-item.rla-active {
      background: rgba(168,85,247,.08) !important;
      color: #7c3aed !important;
    }
    .nav-item.rla-active .bar {
      opacity: 1;
      transform: scaleY(1);
    }
    .nav-item.rla-active .nav-emoji {
      background: rgba(168,85,247,.12);
      box-shadow: 0 0 14px rgba(168,85,247,.2);
    }

    /* ── Active bar ── */
    .bar {
      position: absolute;
      right: 0; top: 8px; bottom: 8px;
      width: 3px;
      border-radius: 4px 0 0 4px;
      background: linear-gradient(180deg, #a855f7, #c084fc);
      box-shadow: 0 0 10px rgba(168,85,247,.35);
      opacity: 0;
      transform: scaleY(.3);
      transition: all .3s cubic-bezier(.34,1.56,.64,1);
    }

    /* ── Slide-in animation ── */
    @keyframes slideIn {
      from { opacity:0; transform:translateX(16px); }
      to   { opacity:1; transform:translateX(0); }
    }
    .nav-item { animation: slideIn .35s ease-out both; }
    .nav-item:nth-child(1) { animation-delay:.05s; }
    .nav-item:nth-child(2) { animation-delay:.10s; }
    .nav-item:nth-child(3) { animation-delay:.15s; }
    .nav-item:nth-child(4) { animation-delay:.20s; }
    .nav-item:nth-child(5) { animation-delay:.25s; }

    /* ── Online dot pulse ── */
    @keyframes onlinePing {
      0%,100% { box-shadow: 0 0 0 0 rgba(52,211,153,.6); }
      70%      { box-shadow: 0 0 0 5px rgba(52,211,153,0); }
    }
    .online-dot { animation: onlinePing 2.2s ease-out infinite; }

    /* ── CTA pulse ── */
    @keyframes ctaGlow {
      0%,100% { box-shadow: 0 4px 18px rgba(124,58,237,.25); }
      50%      { box-shadow: 0 6px 28px rgba(124,58,237,.45); }
    }
    .cta-btn { animation: ctaGlow 2.8s ease-in-out infinite; }

    @keyframes ctaGlowGreen {
      0%,100% { box-shadow: 0 4px 18px rgba(5,150,105,.25); }
      50%      { box-shadow: 0 6px 28px rgba(5,150,105,.45); }
    }
    .cta-btn-green { animation: ctaGlowGreen 2.8s ease-in-out infinite; }

    /* ── Emoji icon ── */
    .nav-emoji {
      width: 34px; height: 34px;
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      font-size: 15px;
      flex-shrink: 0;
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      transition: all .25s ease;
    }

    /* scrollbar */
    aside::-webkit-scrollbar { width: 3px; }
    aside::-webkit-scrollbar-track { background: transparent; }
    aside::-webkit-scrollbar-thumb { background: rgba(168,85,247,.2); border-radius: 99px; }
  `],
  template: `
    <!-- Mobile Backdrop Overlay -->
    <div *ngIf="isOpen" (click)="closeDrawer.emit()" class="md:hidden fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-40 transition-opacity"></div>

    <aside 
      [class.translate-x-0]="isOpen" 
      [class.translate-x-full]="!isOpen" 
      class="sidebar fixed md:sticky inset-y-0 right-0 md:translate-x-0 z-50 md:z-10 flex flex-col w-[268px] flex-shrink-0 h-screen overflow-y-auto transition-transform duration-300 ease-in-out" 
      dir="rtl"
    >
      <!-- Mobile Close Button -->
      <button (click)="closeDrawer.emit()" class="md:hidden absolute top-4 left-4 w-8 h-8 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-xs z-30">
        ✕
      </button>

      <!-- Ambient glow blob -->
      <div class="glow-blob absolute top-10 right-10 w-60 h-60 rounded-full pointer-events-none"
           style="background: radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%);"></div>

      <!-- ── USER CARD (At the top) ── -->
      <div *ngIf="authService.currentUser() as user" 
           [routerLink]="getDashboardRoute()" 
           class="relative z-10 px-5 pt-8 pb-6 text-center flex flex-col items-center border-b border-slate-100 cursor-pointer hover:bg-slate-50 transition-colors">
        <!-- Avatar Wrapper -->
        <div class="relative mb-3 group">
          <!-- Spinning ambient glow border -->
          <div class="absolute -inset-1 rounded-2xl bg-gradient-to-tr from-brand-600 via-brand-400 to-indigo-300 opacity-60 blur-xs group-hover:opacity-100 transition-opacity duration-300 animate-pulse-subtle"></div>
          <img [src]="user.avatar" [alt]="user.name" class="relative w-16 h-16 rounded-2xl object-cover border-2 border-white z-10 shadow-md">
          <div class="online-dot absolute -bottom-1 -left-1 w-3.5 h-3.5 rounded-full border-2"
               style="background: #34d399; border-color: #ffffff; z-index:20;"></div>
        </div>

        <!-- Name & Role -->
        <h3 class="text-sm font-black text-slate-800 mt-2 tracking-wide leading-tight">{{ user.name }}</h3>
        <span class="inline-block mt-2 text-[9px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider transition-all"
              style="background: rgba(168, 85, 247, 0.08); color: #7c3aed; border: 1px solid rgba(168, 85, 247, 0.15);">
          {{ getRoleLabel(user.role) }}
        </span>
      </div>

      <!-- ── NAV ── -->
      <nav class="relative z-10 flex-1 px-3 space-y-0.5">

        <p class="text-[8px] font-extrabold uppercase tracking-[.16em] px-2 pb-2 pt-1"
           style="color: #94a3b8;">القائمة</p>

        <a
          *ngFor="let item of navItems; let i = index"
          [routerLink]="item.route"
          routerLinkActive="rla-active"
          [routerLinkActiveOptions]="{exact: item.route.endsWith('/dashboard')}"
          class="nav-item group relative flex items-center gap-3 px-3 py-2.5 rounded-[13px] text-[12.5px] font-semibold cursor-pointer"
          style="color: #475569;"
        >
          <!-- Active bar -->
          <div class="bar"></div>

          <!-- Emoji icon -->
          <span class="nav-emoji">{{ item.emoji }}</span>

          <!-- Label -->
          <span class="flex-1 truncate">{{ item.label }}</span>

          <!-- Hover arrow -->
          <svg class="w-3.5 h-3.5 opacity-0 group-hover:opacity-40 -translate-x-1 group-hover:translate-x-0 transition-all duration-200 flex-shrink-0"
               fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 19l-7-7 7-7"/>
          </svg>
        </a>
      </nav>

      <!-- ── FOOTER ── -->
      <div class="relative z-10 px-4 pt-4 pb-6">

        <div class="h-px mb-4"
             style="background: linear-gradient(90deg, transparent, rgba(168,85,247,.15), transparent);"></div>

        <!-- CTA -->
        <ng-container *ngIf="authService.currentUser() as user">

          <a *ngIf="user.role === 'student'"
            routerLink="/student/posts/create"
            class="cta-btn flex items-center justify-center gap-2 w-full py-3.5 text-white text-[11.5px] font-bold rounded-2xl mb-2.5 transition-all hover:brightness-110 hover:scale-[1.02] active:scale-[.98]"
            style="background: linear-gradient(135deg, #370060, #4c007e);">
            <span>✨</span> نشر طلب مدرس جديد
          </a>

          <a *ngIf="user.role === 'teacher'"
            routerLink="/teacher/session-setup"
            class="cta-btn-green flex items-center justify-center gap-2 w-full py-3.5 text-white text-[11.5px] font-bold rounded-2xl mb-2.5 transition-all hover:brightness-110 hover:scale-[1.02] active:scale-[.98]"
            style="background: linear-gradient(135deg, #065f46, #059669);">
            <span>⚙️</span> إعدادات الحصص والأسعار
          </a>

        </ng-container>

        <!-- Logout -->
        <button (click)="logout()"
          class="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl text-[11px] font-semibold transition-all duration-200"
          style="color: #ef4444; background: rgba(239, 68, 68, 0.05); border: 1px solid rgba(239, 68, 68, 0.1);"
          onmouseover="this.style.color='#ffffff'; this.style.background='#ef4444'; this.style.borderColor='#ef4444'"
          onmouseout="this.style.color='#ef4444'; this.style.background='rgba(239, 68, 68, 0.05)'; this.style.borderColor='rgba(239, 68, 68, 0.1)'">
          <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/>
          </svg>
          تسجيل الخروج
        </button>

        <p class="text-center mt-4 text-[7px] font-medium tracking-widest uppercase"
           style="color: rgba(168,85,247,.3);">Easy Learn © 2026</p>
      </div>

    </aside>
  `
})
export class SidebarComponent implements OnInit {
  authService = inject(AuthService);
  navItems: NavItem[] = [];

  @Input() isOpen = false;
  @Output() closeDrawer = new EventEmitter<void>();

  ngOnInit() { this.buildNavItems(); }

  private buildNavItems() {
    const role = (this.authService.currentUser()?.role || 'student').toLowerCase();
    switch (role) {
      case 'student':
        this.navItems = [
          { label: 'الرئيسية',          route: '/student/dashboard',    emoji: '🏠' },
          { label: 'مجتمع التعلم',       route: '/student/community',    emoji: '🌐' },
          { label: 'منشوراتي المحفوظة',  route: '/student/saved-posts',  emoji: '🔖' },
          { label: 'طلب مدرس جديد',    route: '/student/posts/create', emoji: '✨' },
          { label: 'طلباتي المنشورة',   route: '/student/posts',        emoji: '📋' },
          { label: 'المدرسون المفصلون',  route: '/student/favorites',    emoji: '❤️' },
          { label: 'المحادثات والرسائل',  route: '/student/messages',     emoji: '💬' },
          { label: 'الإشعارات والتنبيهات', route: '/student/notifications', emoji: '🔔' },
          { label: 'دليل المدرسين',     route: '/student/teachers',     emoji: '🔍' },
          { label: 'جلساتي وحصصي',     route: '/student/sessions',     emoji: '📅' },
        ]; break;
      case 'teacher':
        this.navItems = [
          { label: 'لوحة التحكم',           route: '/teacher/dashboard',      emoji: '📊' },
          { label: 'مجتمع التعلم',           route: '/teacher/community',      emoji: '🌐' },
          { label: 'المنشورات المحفوظة',     route: '/teacher/saved-posts',    emoji: '🔖' },
          { label: 'إعداد الحصص والأسعار',  route: '/teacher/session-setup',  emoji: '⚙️' },
          { label: 'طلبات الطلاب والعروض', route: '/teacher/proposals',      emoji: '📩' },
          { label: 'المحادثات والرسائل',   route: '/teacher/messages',       emoji: '💬' },
          { label: 'الإشعارات والتنبيهات',  route: '/teacher/notifications',  emoji: '🔔' },
          { label: 'دليل المدرسين',        route: '/teacher/teachers',       emoji: '🔍' },
          { label: 'البروفايل والتوثيق',    route: '/teacher/profile',        emoji: '👤' },
          { label: 'تقييمات الطلاب',        route: '/teacher/reviews',        emoji: '⭐' },
        ]; break;
      case 'parent':
        this.navItems = [
          { label: 'متابعة الأولاد', route: '/parent/dashboard', emoji: '👨‍👧' },
          { label: 'حجوزات الحصص',  route: '/parent/sessions',  emoji: '📅' },
          { label: 'الإشعارات والتنبيهات', route: '/parent/notifications', emoji: '🔔' },
          { label: 'دليل المدرسين', route: '/parent/teachers',          emoji: '🔍' },
        ]; break;
      case 'admin':
        this.navItems = [
          { label: 'إحصائيات النظام',   route: '/admin/dashboard',        emoji: '📊' },
          { label: 'إدارة المستخدمين', route: '/admin/users',             emoji: '👥' },
          { label: 'توثيق المعلمين',    route: '/admin/teachers',          emoji: '🛡️' },
          { label: 'الحصص والجلسات',   route: '/admin/sessions',          emoji: '📅' },
          { label: 'طلبات المنشورات',   route: '/admin/posts',             emoji: '📝' },
          { label: 'إدارة الإعلانات',  route: '/admin/ads',              emoji: '📢' },
          { label: 'المحادثات والرسائل', route: '/admin/messages',        emoji: '💬' },
          { label: 'الإشعارات والتنبيهات', route: '/admin/notifications', emoji: '🔔' },
        ]; break;
      default: this.navItems = [];
    }
  }


  getDashboardRoute(): string {
    const role = (this.authService.currentUser()?.role || 'student').toLowerCase();
    return `/${role}/dashboard`;
  }

  getRoleLabel(role?: string): string {
    const map: Record<string, string> = {
      student: 'طالب', teacher: 'معلم معتمد', parent: 'ولي أمر', admin: 'مسؤول النظام'
    };
    return map[role ?? ''] ?? 'مستخدم';
  }

  logout() {
    this.authService.logout();
    window.location.href = '/';
  }
}

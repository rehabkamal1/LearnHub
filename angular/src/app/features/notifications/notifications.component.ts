import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';
import { UserNotification } from '../../core/models/notification.model';

import { Router } from '@angular/router';

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="max-w-4xl mx-auto space-y-6 py-4 font-cairo" dir="rtl">
      
      <!-- HERO HEADER -->
      <div class="flex items-center justify-between bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div class="flex items-center gap-3">
          <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center text-xl font-bold">
            🔔
          </div>
          <div>
            <h1 class="text-xl font-black text-slate-900">مركز الإشعارات والتنبيهات</h1>
            <p class="text-xs text-slate-500 mt-0.5">تتبع عروض المدرسين، التعليقات، الإعجابات، وتنبيهات الطلبات المطابقة لحسابك.</p>
          </div>
        </div>

        <button 
          *ngIf="notificationService.unreadCount() > 0"
          (click)="notificationService.markAllAsRead()"
          class="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold text-xs rounded-xl transition-all"
        >
          تحديد الكل كقروء ✓
        </button>
      </div>

      <!-- NOTIFICATIONS LIST -->
      <div *ngIf="notifications.length > 0; else noNotifsTpl" class="space-y-3">
        <div 
          *ngFor="let notif of notifications" 
          (click)="markReadAndNavigate(notif)"
          [class]="notif.read ? 'bg-white border-slate-200 opacity-80' : 'bg-indigo-50/40 border-indigo-200 shadow-sm'"
          class="p-5 rounded-2xl border transition-all hover:border-indigo-300 cursor-pointer flex items-start justify-between gap-4"
        >
          <div class="flex items-start gap-4">
            <div [ngSwitch]="notif.type" class="w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 mt-1">
              <span *ngSwitchCase="'proposal'" class="bg-violet-100 text-violet-700 p-2 rounded-xl">📩</span>
              <span *ngSwitchCase="'session'" class="bg-emerald-100 text-emerald-700 p-2 rounded-xl">📅</span>
              <span *ngSwitchCase="'comment'" class="bg-blue-100 text-blue-700 p-2 rounded-xl">💬</span>
              <span *ngSwitchCase="'like'" class="bg-rose-100 text-rose-700 p-2 rounded-xl">❤️</span>
              <span *ngSwitchCase="'matching_post'" class="bg-amber-100 text-amber-700 p-2 rounded-xl">🎯</span>
              <span *ngSwitchDefault class="bg-indigo-100 text-indigo-700 p-2 rounded-xl">🔔</span>
            </div>

            <div class="space-y-1">
              <div class="flex items-center gap-2">
                <h4 class="text-sm font-black text-slate-900">{{ notif.title }}</h4>
                <span *ngIf="!notif.read" class="w-2 h-2 rounded-full bg-indigo-600 animate-pulse"></span>
              </div>
              <p class="text-xs text-slate-700 leading-relaxed font-medium">{{ notif.message }}</p>
              <span class="text-[11px] text-slate-400 font-bold block pt-1">{{ notif.time }}</span>
            </div>
          </div>

          <a *ngIf="notif.link" [routerLink]="notif.link" class="text-xs font-black text-indigo-600 hover:underline flex-shrink-0">
            الانتقال للتفاصيل ←
          </a>
        </div>
      </div>

      <ng-template #noNotifsTpl>
        <div class="bg-white rounded-3xl p-12 border border-slate-200 text-center space-y-3">
          <div class="w-16 h-16 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto text-2xl">🔔</div>
          <h4 class="text-base font-bold text-slate-900">لا توجد إشعارات حالياً</h4>
          <p class="text-xs text-slate-500">ستظهر هنا جميع التنبيهات والعروض فور استقبالها.</p>
        </div>
      </ng-template>

    </div>
  `
})
export class NotificationsComponent implements OnInit {
  notificationService = inject(NotificationService);
  router = inject(Router);

  ngOnInit() {
    this.notificationService.fetchNotifications();
  }

  get notifications(): UserNotification[] {
    return this.notificationService.notificationsList();
  }

  markReadAndNavigate(notif: UserNotification) {
    this.notificationService.markAsRead(notif.id);
    if (notif.link) {
      this.router.navigateByUrl(notif.link);
    } else {
      this.router.navigateByUrl('/student/posts');
    }
  }
}



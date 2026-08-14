import { Component, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { SessionService } from '../../../core/services/session.service';


@Component({
  selector: 'app-parent-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="space-y-6 md:space-y-8">
      
      <!-- WELCOME BANNER -->
      <div *ngIf="authService.currentUser() as user" class="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 md:p-10 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 border border-white/10">
        
        <!-- Decorative elements -->
        <div class="absolute top-0 right-0 w-64 h-64 bg-amber-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div class="absolute bottom-0 left-0 w-48 h-48 bg-indigo-500/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3"></div>

        <div class="flex flex-col sm:flex-row items-center sm:items-start md:items-center text-center sm:text-right gap-6 relative z-10">
          <div class="relative">
            <img [src]="user.avatar" [alt]="user.name" class="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-4 border-white/10 shadow-xl">
            <div class="absolute -bottom-2 -left-2 bg-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg border-2 border-indigo-950 flex items-center gap-1">
              👨‍👩‍👧 ولي أمر
            </div>
          </div>
          <div>
            <h1 class="text-2xl sm:text-3xl md:text-4xl font-black font-cairo drop-shadow-md">لوحة متابعة أولياء الأمور</h1>
            <p class="text-sm md:text-base text-indigo-200 mt-2 max-w-xl leading-relaxed">
              مرحباً {{ user.name }}. تتابع هنا المواعيد والحصص والمعلمين لكل ابن من أبنائك.
            </p>
          </div>
        </div>
        
        <div class="relative z-10 w-full md:w-auto flex justify-center">
          <a routerLink="/teachers" class="group relative px-8 py-4 bg-white/10 backdrop-blur-md text-white text-sm md:text-base font-black rounded-2xl border border-white/20 shadow-lg transition-all hover:bg-white/20 whitespace-nowrap overflow-hidden">
            <span class="relative z-10 flex items-center gap-2">
              <span class="text-xl">🔍</span> دليل المدرسين المعتمدين
            </span>
          </a>
        </div>
      </div>

      <!-- CHILDREN PROFILE CARDS -->
      <div class="space-y-6 bg-white rounded-3xl p-6 md:p-8 border border-slate-200/60 shadow-sm">
        
        <div class="flex items-center gap-3 border-b border-slate-100 pb-4">
          <div class="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600 text-lg">👨‍👧‍👦</div>
          <h3 class="text-lg md:text-xl font-black text-slate-900 font-cairo tracking-tight">الأبناء المسجلين في النظام</h3>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div *ngFor="let child of children" class="bg-white border border-slate-200/80 hover:border-indigo-300 rounded-3xl p-6 transition-all hover:shadow-md group">
            
            <div class="flex items-center justify-between mb-5">
              <div class="flex items-center gap-4">
                <img [src]="child.avatar" [alt]="child.name" class="w-14 h-14 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform">
                <div>
                  <h4 class="text-base font-bold text-slate-900 mb-0.5">{{ child.name }}</h4>
                  <span class="text-xs text-indigo-600 font-bold block">{{ child.grade }}</span>
                </div>
              </div>
              <span class="px-3 py-1 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-xl border border-emerald-100 uppercase tracking-wider">
                طالب نشط
              </span>
            </div>

            <!-- Sessions for this child -->
            <div class="pt-4 border-t border-slate-100 space-y-3">
              <span class="text-xs font-bold text-slate-500 flex items-center gap-2">
                <span>⏰</span> الحصص القادمة للابن:
              </span>
              
              <div *ngIf="childSessions().length > 0; else noChildSessionsTpl">
                <div *ngFor="let ses of childSessions()" class="bg-slate-50 hover:bg-indigo-50/50 p-4 rounded-2xl border border-slate-100 transition-colors flex items-center justify-between gap-4 mb-2">
                  <div class="min-w-0">
                    <span class="font-bold text-slate-900 block truncate text-sm mb-1">{{ ses.subject }}</span>
                    <span class="text-slate-500 text-xs font-medium block truncate">المعلم: {{ ses.teacherName }}</span>
                  </div>
                  <div class="text-left flex-shrink-0">
                    <span class="font-bold text-indigo-600 text-xs block">{{ ses.scheduledAt }}</span>
                  </div>
                </div>
              </div>
              
              <ng-template #noChildSessionsTpl>
                 <div class="text-center py-4 text-slate-400 text-xs font-medium bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                   لا توجد حصص مجدولة حالياً
                 </div>
              </ng-template>
            </div>

            <div class="pt-4 flex mt-2">
              <a routerLink="/student/posts/create" class="flex-1 text-center py-3 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl transition-all shadow-md">
                + طلب درس خاص لـ {{ child.name }}
              </a>
            </div>
          </div>
        </div>
      </div>

    </div>
  `
})
export class ParentDashboardComponent {
  authService = inject(AuthService);
  sessionService = inject(SessionService);

  children = [
    {
      id: 'c1',
      name: 'رحاب كمال (الابنة)',
      grade: 'الثانوية العامة - الصف الثالث',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80'
    },
    {
      id: 'c2',
      name: 'عمر محمد (الابن)',
      grade: 'المرحلة الإعدادية - الصف الثاني',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80'
    }
  ];

  childSessions = computed(() => {
    const list = this.sessionService.getSessions();
    return Array.isArray(list) ? list.slice(0, 2) : [];
  });
}

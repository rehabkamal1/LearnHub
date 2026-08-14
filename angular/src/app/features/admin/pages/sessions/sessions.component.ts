import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { SessionService } from '../../../../core/services/session.service';

@Component({
  selector: 'app-admin-sessions',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  template: `
    <div class="space-y-6 font-cairo text-right" dir="rtl">
      
      <!-- PAGE SUB-NAVIGATION BAR -->
      <div class="bg-white rounded-2xl p-2 border border-slate-200/80 shadow-sm flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <a routerLink="/admin/dashboard" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📊 الإحصائيات العامة</span>
        </a>
        <a routerLink="/admin/users" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>👥 المستخدمون</span>
        </a>
        <a routerLink="/admin/teachers" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>🛡️ المعلمون والتوثيق</span>
        </a>
        <a routerLink="/admin/sessions" routerLinkActive="bg-purple-950 text-white shadow-sm" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📅 الحصص والجلسات</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">{{ allSessions().length }}</span>
        </a>
        <a routerLink="/admin/posts" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📝 الطلبات والمنشورات</span>
        </a>
        <a routerLink="/admin/ads" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📢 الإعلانات</span>
        </a>
      </div>

      <!-- TUTORING SESSIONS MANAGEMENT PANEL -->
      <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 class="text-xl font-black text-slate-900">إدارة حجوزات ورسومات الجلسات (صفحة مستقلة)</h1>
            <p class="text-xs text-slate-500 mt-1">متابعة مواعيد الحصص المجدولة بين الطلاب والمعلمين، حالات الدفع، وروابط الاجتماعات المباشرة.</p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <select [ngModel]="sessionStatusFilter()" (ngModelChange)="sessionStatusFilter.set($event); sessionsPage.set(1)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-purple-500">
              <option value="all">جميع الحالات</option>
              <option value="awaiting_payment">بانتظار السداد</option>
              <option value="confirmed">مؤكدة</option>
              <option value="completed">مكتملة</option>
            </select>

            <input [ngModel]="searchSessionQuery()" (ngModelChange)="searchSessionQuery.set($event); sessionsPage.set(1)" placeholder="بحث برقم الحصة، الطالب، المعلم، المادة..." class="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 w-64 focus:ring-2 focus:ring-purple-500">
          </div>
        </div>

        <!-- Sessions Table -->
        <div class="overflow-x-auto rounded-xl border border-slate-200/80">
          <table class="w-full text-xs text-right text-slate-700">
            <thead class="bg-slate-50 text-slate-900 font-bold border-b border-slate-200">
              <tr>
                <th class="p-3.5 whitespace-nowrap">رقم الحصة</th>
                <th class="p-3.5 whitespace-nowrap">الطالب</th>
                <th class="p-3.5 whitespace-nowrap">المعلم</th>
                <th class="p-3.5 whitespace-nowrap">المادة والموعد</th>
                <th class="p-3.5 whitespace-nowrap">المبلغ</th>
                <th class="p-3.5 whitespace-nowrap">الحالة</th>
                <th class="p-3.5 text-center whitespace-nowrap">رابط الاجتماع</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngFor="let s of paginatedSessions()" class="hover:bg-slate-50/80 transition-colors">
                <td class="p-3.5 font-mono text-xs text-slate-400 font-bold">#{{ s.id }}</td>
                <td class="p-3.5 font-black text-slate-900">{{ s.studentName }}</td>
                <td class="p-3.5 font-bold text-indigo-700">{{ s.teacherName }}</td>
                <td class="p-3.5">
                  <span class="font-bold text-slate-800 block">{{ s.subject }}</span>
                  <span class="text-[10px] text-slate-400 dir-ltr text-right block">{{ s.scheduledAt }}</span>
                </td>
                <td class="p-3.5 font-black text-emerald-600">{{ s.price }} ج.م</td>
                <td class="p-3.5">
                  <span [ngClass]="{
                    'bg-amber-50 text-amber-700 border-amber-200': s.status === 'awaiting_payment',
                    'bg-emerald-50 text-emerald-700 border-emerald-200': s.status === 'confirmed',
                    'bg-indigo-50 text-indigo-700 border-indigo-200': s.status === 'completed'
                  }" class="px-2.5 py-1 rounded-lg text-[10px] font-black border">
                    {{ s.status === 'awaiting_payment' ? 'بانتظار السداد' : (s.status === 'confirmed' ? 'مؤكدة' : 'مكتملة') }}
                  </span>
                </td>
                <td class="p-3.5 text-center">
                  <a [href]="s.meetingUrl" target="_blank" class="px-3 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-[10px] font-black transition-colors inline-block">
                    🔗 فتح الاجتماع
                  </a>
                </td>
              </tr>
              <tr *ngIf="paginatedSessions().length === 0">
                <td colspan="7" class="p-8 text-center text-slate-400 font-bold">لا توجد جلسات مسجلة بهذه الفلاتر.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Sessions Pagination Bar -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs">
          <span class="text-slate-500 font-medium">
            عرض {{ sessionsStartIndex() }} إلى {{ sessionsEndIndex() }} من إجمالي {{ filteredSessionsList().length }} حصة
          </span>
          <div class="flex items-center gap-2">
            <button [disabled]="sessionsPage() === 1" (click)="sessionsPage.set(sessionsPage() - 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">السابق</button>
            <span class="px-3 py-1.5 bg-purple-50 text-purple-950 rounded-lg font-black border border-purple-200">{{ sessionsPage() }} / {{ totalSessionsPages() || 1 }}</span>
            <button [disabled]="sessionsPage() >= totalSessionsPages()" (click)="sessionsPage.set(sessionsPage() + 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">التالي</button>
          </div>
        </div>

      </div>

    </div>
  `
})
export class AdminSessionsComponent {
  sessionService = inject(SessionService);

  searchSessionQuery = signal<string>('');
  sessionStatusFilter = signal<string>('all');
  sessionsPage = signal<number>(1);
  pageSize = 10;

  allSessions = computed(() => {
    const list = this.sessionService.getSessions();
    return Array.isArray(list) ? list : [];
  });

  filteredSessionsList = computed(() => {
    const status = this.sessionStatusFilter();
    const query = this.searchSessionQuery().trim().toLowerCase();
    let list = this.allSessions();

    if (status !== 'all') {
      list = list.filter(s => s.status === status);
    }

    if (query) {
      list = list.filter(s =>
        String(s.id).toLowerCase().includes(query) ||
        (s.studentName && s.studentName.toLowerCase().includes(query)) ||
        (s.teacherName && s.teacherName.toLowerCase().includes(query)) ||
        (s.subject && s.subject.toLowerCase().includes(query)) ||
        (s.scheduledAt && s.scheduledAt.toLowerCase().includes(query)) ||
        (s.price && String(s.price).includes(query))
      );
    }

    return list;
  });

  paginatedSessions = computed(() => {
    const list = this.filteredSessionsList();
    const start = (this.sessionsPage() - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  });

  totalSessionsPages = computed(() => Math.ceil(this.filteredSessionsList().length / this.pageSize));
  sessionsStartIndex = computed(() => (this.filteredSessionsList().length === 0 ? 0 : (this.sessionsPage() - 1) * this.pageSize + 1));
  sessionsEndIndex = computed(() => Math.min(this.sessionsPage() * this.pageSize, this.filteredSessionsList().length));
}

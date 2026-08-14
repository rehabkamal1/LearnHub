import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { TeacherService } from '../../../../core/services/teacher.service';
import { StarRatingComponent } from '../../../../shared/components/star-rating/star-rating.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-teachers',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive, StarRatingComponent],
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
        <a routerLink="/admin/teachers" routerLinkActive="bg-purple-950 text-white shadow-sm" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>🛡️ المعلمون والتوثيق</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">{{ allTeachers().length }}</span>
        </a>
        <a routerLink="/admin/sessions" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📅 الحصص والجلسات</span>
        </a>
        <a routerLink="/admin/posts" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📝 الطلبات والمنشورات</span>
        </a>
        <a routerLink="/admin/ads" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📢 الإعلانات</span>
        </a>
      </div>

      <!-- TEACHERS MANAGEMENT PANEL -->
      <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 class="text-xl font-black text-slate-900">إدارة وتوثيق بروفايلات المعلمين (صفحة مستقلة)</h1>
            <p class="text-xs text-slate-500 mt-1">تصفح البروفايل الكامل لكل معلم، محادثته مباشرة، ومنح شارة التوثيق المعتمَد.</p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <select [ngModel]="teacherVerificationFilter()" (ngModelChange)="teacherVerificationFilter.set($event); teachersPage.set(1)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-purple-500">
              <option value="all">جميع حالات التوثيق</option>
              <option value="verified">الموثقون فقط ✓</option>
              <option value="unverified">غير الموثقين</option>
            </select>

            <select [ngModel]="teacherSubjectFilter()" (ngModelChange)="teacherSubjectFilter.set($event); teachersPage.set(1)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-purple-500">
              <option value="all">جميع التخصصات</option>
              <option *ngFor="let s of allSubjectsList()" [value]="s">{{ s }}</option>
            </select>

            <input [ngModel]="searchTeacherQuery()" (ngModelChange)="searchTeacherQuery.set($event); teachersPage.set(1)" placeholder="بحث باسم المعلم، التخصص، المؤهل، السعر..." class="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 w-60 focus:ring-2 focus:ring-purple-500">
          </div>
        </div>

        <!-- Teachers Table -->
        <div class="overflow-x-auto rounded-xl border border-slate-200/80">
          <table class="w-full text-xs text-right text-slate-700">
            <thead class="bg-slate-50 text-slate-900 font-bold border-b border-slate-200">
              <tr>
                <th class="p-3.5 whitespace-nowrap">المعلم</th>
                <th class="p-3.5 whitespace-nowrap">التخصصات والدرجة العلمية</th>
                <th class="p-3.5 whitespace-nowrap">سعر الحصة</th>
                <th class="p-3.5 whitespace-nowrap">التقييم</th>
                <th class="p-3.5 whitespace-nowrap">حالة التوثيق</th>
                <th class="p-3.5 text-center whitespace-nowrap">الإجراءات والبروفايل</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngFor="let t of paginatedTeachers()" class="hover:bg-slate-50/80 transition-colors">
                <td class="p-3.5">
                  <div class="flex items-center gap-3">
                    <img [src]="t.avatar" [alt]="t.name" class="w-10 h-10 rounded-xl object-cover border border-slate-200 cursor-pointer" (click)="goToTeacherProfile(t.id)" width="40" height="40" loading="lazy">
                    <div>
                      <span (click)="goToTeacherProfile(t.id)" class="font-black text-slate-900 block text-xs cursor-pointer hover:text-indigo-600 transition-colors">{{ t.name }}</span>
                      <span class="text-[10px] text-slate-400 font-medium">{{ t.location }}</span>
                    </div>
                  </div>
                </td>
                <td class="p-3.5">
                  <span class="font-bold text-slate-800 block text-xs mb-0.5">{{ t.subjects.join(', ') }}</span>
                  <span class="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">{{ t.education }}</span>
                </td>
                <td class="p-3.5 font-black text-indigo-600 text-xs">{{ t.hourlyRate }} ج.م</td>
                <td class="p-3.5">
                  <app-star-rating [rating]="t.rating" [readonly]="true" [showValue]="true"></app-star-rating>
                </td>
                <td class="p-3.5">
                  <span *ngIf="t.isVerified" class="px-2.5 py-1 rounded-lg text-[10px] font-black bg-indigo-50 text-indigo-700 border border-indigo-100">✓ موثق ومعتمد</span>
                  <span *ngIf="!t.isVerified" class="px-2.5 py-1 rounded-lg text-[10px] font-black bg-slate-100 text-slate-500 border border-slate-200">غير موثق</span>
                </td>
                <td class="p-3.5 text-center">
                  <div class="flex items-center justify-center gap-1.5">
                    <button (click)="goToTeacherProfile(t.id)" class="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer">البروفايل 👤</button>
                    <button (click)="chatWithTeacher(t)" class="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-[11px] font-black transition-colors cursor-pointer">محادثة 💬</button>
                    <button (click)="toggleVerification(t.id)" 
                      [class.bg-indigo-600]="!t.isVerified" [class.bg-rose-500]="t.isVerified"
                      class="px-2.5 py-1 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer">
                      {{ t.isVerified ? 'إلغاء التوثيق' : 'توثيق 🛡️' }}
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="paginatedTeachers().length === 0">
                <td colspan="6" class="p-8 text-center text-slate-400 font-bold">لا يوجد معلمون مطابقون لفلاتر البحث.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Teachers Pagination Bar -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs">
          <span class="text-slate-500 font-medium">
            عرض {{ teachersStartIndex() }} إلى {{ teachersEndIndex() }} من إجمالي {{ filteredTeachersList().length }} معلم
          </span>
          <div class="flex items-center gap-2">
            <button [disabled]="teachersPage() === 1" (click)="teachersPage.set(teachersPage() - 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">السابق</button>
            <span class="px-3 py-1.5 bg-purple-50 text-purple-950 rounded-lg font-black border border-purple-200">{{ teachersPage() }} / {{ totalTeachersPages() || 1 }}</span>
            <button [disabled]="teachersPage() >= totalTeachersPages()" (click)="teachersPage.set(teachersPage() + 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">التالي</button>
          </div>
        </div>

      </div>

    </div>
  `
})
export class AdminTeachersComponent {
  teacherService = inject(TeacherService);
  router = inject(Router);

  searchTeacherQuery = signal<string>('');
  teacherVerificationFilter = signal<string>('all');
  teacherSubjectFilter = signal<string>('all');
  teachersPage = signal<number>(1);
  pageSize = 10;

  allTeachers = computed(() => {
    const list = this.teacherService.getTeachers();
    return Array.isArray(list) ? list : [];
  });

  allSubjectsList = computed(() => {
    const set = new Set<string>();
    this.allTeachers().forEach(t => {
      if (Array.isArray(t.subjects)) {
        t.subjects.forEach(s => set.add(s));
      }
    });
    return Array.from(set);
  });

  filteredTeachersList = computed(() => {
    const query = this.searchTeacherQuery().trim().toLowerCase();
    const verifyFilter = this.teacherVerificationFilter();
    const subjectFilter = this.teacherSubjectFilter();
    let list = this.allTeachers();

    if (verifyFilter === 'verified') {
      list = list.filter(t => t.isVerified);
    } else if (verifyFilter === 'unverified') {
      list = list.filter(t => !t.isVerified);
    }

    if (subjectFilter !== 'all') {
      list = list.filter(t => t.subjects && t.subjects.includes(subjectFilter));
    }

    if (query) {
      list = list.filter(t => 
        t.name.toLowerCase().includes(query) || 
        String(t.id).toLowerCase().includes(query) ||
        (t.education && t.education.toLowerCase().includes(query)) ||
        (t.location && t.location.toLowerCase().includes(query)) ||
        (t.hourlyRate && String(t.hourlyRate).includes(query)) ||
        t.subjects.some(s => s.toLowerCase().includes(query))
      );
    }

    return list;
  });

  paginatedTeachers = computed(() => {
    const list = this.filteredTeachersList();
    const start = (this.teachersPage() - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  });

  totalTeachersPages = computed(() => Math.ceil(this.filteredTeachersList().length / this.pageSize));
  teachersStartIndex = computed(() => (this.filteredTeachersList().length === 0 ? 0 : (this.teachersPage() - 1) * this.pageSize + 1));
  teachersEndIndex = computed(() => Math.min(this.teachersPage() * this.pageSize, this.filteredTeachersList().length));

  goToTeacherProfile(teacherId: string | number) {
    if (!teacherId) return;
    this.router.navigate(['/admin/teachers', teacherId]);
  }

  chatWithTeacher(teacher: any) {
    this.router.navigate(['/admin/messages'], { queryParams: { partnerId: teacher.id } });
  }

  toggleVerification(teacherId: string) {
    this.teacherService.toggleVerification(teacherId);
    Swal.fire({
      icon: 'success',
      title: 'تم تحديث حالة التوثيق بنجاح!',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2000
    });
  }
}

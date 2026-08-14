import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TeacherService } from '../../../core/services/teacher.service';
import { AuthService } from '../../../core/services/auth.service';
import { TeacherProfile } from '../../../core/models/teacher.model';
import { TeacherCardComponent } from '../../../shared/components/teacher-card/teacher-card.component';

@Component({
  selector: 'app-teachers-list',
  standalone: true,
  imports: [CommonModule, FormsModule, TeacherCardComponent],
  template: `
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      <!-- Page Header -->
      <div class="bg-gradient-to-r from-indigo-900 via-slate-900 to-indigo-950 text-white rounded-3xl p-8 sm:p-10 shadow-xl">
        <h1 class="text-2xl sm:text-4xl font-black font-cairo mb-2">دليل المعلمين المعتمدين</h1>
        <p class="text-xs sm:text-sm text-slate-300">اختر معلمك المناسب حسب المادة، السعر بالساعة، الأيام المتاحة وسعة المجموعة.</p>
      </div>

      <!-- Filters & Content Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        <!-- Filters Sidebar -->
        <div class="bg-white rounded-2xl border border-slate-200 p-5 space-y-6 h-fit shadow-sm">
          <h3 class="text-base font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center justify-between">
            <span>تصفية النتائج</span>
            <button (click)="resetFilters()" class="text-xs text-indigo-600 font-bold hover:underline">إعادة ضبط</button>
          </h3>

          <!-- Subject Filter -->
          <div class="space-y-2">
            <label class="text-xs font-bold text-slate-700 block">المادة الدراسية</label>
            <select [(ngModel)]="selectedSubject" (change)="applyFilters()" class="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">جميع المواد الدراسية</option>
              <option value="الرياضيات">الرياضيات</option>
              <option value="الفيزياء">الفيزياء</option>
              <option value="الكيمياء">الكيمياء</option>
              <option value="اللغة الإنجليزية">اللغة الإنجليزية</option>
              <option value="اللغة العربية">اللغة العربية</option>
              <option value="الأحياء">الأحياء</option>
            </select>
          </div>

          <!-- Session Type Filter -->
          <div class="space-y-2">
            <label class="text-xs font-bold text-slate-700 block">نوع الجلسة</label>
            <select [(ngModel)]="selectedSessionType" (change)="applyFilters()" class="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="all">الكل (فردي وجماعي)</option>
              <option value="individual">فردي فقط (1-on-1)</option>
              <option value="group">مجموعات فقط</option>
            </select>
          </div>

          <!-- Day Filter -->
          <div class="space-y-2">
            <label class="text-xs font-bold text-slate-700 block">الأيام المتاحة</label>
            <select [(ngModel)]="selectedDay" (change)="applyFilters()" class="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="">أي يوم</option>
              <option value="السبت">السبت</option>
              <option value="الأحد">الأحد</option>
              <option value="الإثنين">الإثنين</option>
              <option value="الثلاثاء">الثلاثاء</option>
              <option value="الأربعاء">الأربعاء</option>
              <option value="الخميس">الخميس</option>
              <option value="الجمعة">الجمعة</option>
            </select>
          </div>

          <!-- Max Price Filter -->
          <div class="space-y-2">
            <div class="flex justify-between text-xs font-bold text-slate-700">
              <span>الحد الأقصى للسعر:</span>
              <span class="text-indigo-600 font-black">{{ maxPrice }} ج.م</span>
            </div>
            <input type="range" min="100" max="500" step="20" [(ngModel)]="maxPrice" (input)="applyFilters()" class="w-full accent-indigo-600 cursor-pointer">
          </div>

          <!-- Verified Only Filter -->
          <div class="pt-2 border-t border-slate-100 flex items-center justify-between">
            <span class="text-xs font-bold text-slate-700">معلمين موثقين فقط</span>
            <input type="checkbox" [(ngModel)]="verifiedOnly" (change)="applyFilters()" class="w-4 h-4 accent-indigo-600 rounded cursor-pointer">
          </div>
        </div>

        <!-- Teachers Grid -->
        <div class="lg:col-span-3">
          <div class="flex items-center justify-between mb-4">
            <span class="text-xs font-bold text-slate-500">تم العثور على <strong class="text-indigo-600 font-black">{{ filteredTeachers.length }}</strong> معلم</span>
          </div>

          <div *ngIf="filteredTeachers.length > 0; else emptyTpl" class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <app-teacher-card *ngFor="let teacher of filteredTeachers" [teacher]="teacher"></app-teacher-card>
          </div>

          <ng-template #emptyTpl>
            <div class="bg-white rounded-2xl p-12 border border-slate-200 text-center space-y-4 shadow-sm">
              <div class="w-16 h-16 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto text-2xl">🔍</div>
              <h4 class="text-base font-bold text-slate-900">لم نجد معلمين يطابقون هذه الفلترة</h4>
              <p class="text-xs text-slate-500">جرب تغيير معايير البحث أو اختيار مادة أخرى.</p>
              <button (click)="resetFilters()" class="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold">إعادة ضبط الفلاتر</button>
            </div>
          </ng-template>
        </div>

      </div>

    </div>
  `
})
export class TeachersListComponent implements OnInit {
  teacherService = inject(TeacherService);
  route = inject(ActivatedRoute);
  authService = inject(AuthService);
  router = inject(Router);

  selectedSubject: string = '';
  selectedSessionType: string = 'all';
  selectedDay: string = '';
  maxPrice: number = 500;
  verifiedOnly: boolean = false;

  filteredTeachers: TeacherProfile[] = [];

  ngOnInit() {
    const user = this.authService.currentUser();
    const currentUrl = this.router.url;

    if (user && !currentUrl.startsWith('/student') && !currentUrl.startsWith('/teacher') && !currentUrl.startsWith('/parent') && !currentUrl.startsWith('/admin')) {
      const role = (user.role || 'student').toLowerCase();
      this.router.navigate([`/${role}/teachers`]);
      return;
    }

    this.route.queryParams.subscribe(params => {
      if (params['subject']) {
        this.selectedSubject = params['subject'];
      }
      this.applyFilters();
    });
  }

  applyFilters() {
    this.filteredTeachers = this.teacherService.getTeachers().filter(t => {
      if (this.selectedSubject && !t.subjects.includes(this.selectedSubject)) {
        return false;
      }
      if (this.selectedSessionType !== 'all' && t.sessionType !== 'both' && t.sessionType !== this.selectedSessionType) {
        return false;
      }
      if (this.selectedDay && !t.availableDays.includes(this.selectedDay)) {
        return false;
      }
      if (t.hourlyRate > this.maxPrice) {
        return false;
      }
      if (this.verifiedOnly && !t.isVerified) {
        return false;
      }
      return true;
    });
  }

  resetFilters() {
    this.selectedSubject = '';
    this.selectedSessionType = 'all';
    this.selectedDay = '';
    this.maxPrice = 500;
    this.verifiedOnly = false;
    this.applyFilters();
  }
}

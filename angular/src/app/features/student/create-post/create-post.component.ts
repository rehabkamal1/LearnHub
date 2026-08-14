import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { PostService } from '../../../core/services/post.service';
import { AuthService } from '../../../core/services/auth.service';
import { SessionType } from '../../../core/models/post.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-student-create-post',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-3xl mx-auto space-y-6 py-4">
      
      <!-- Header -->
      <div class="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl">
        <h1 class="text-xl sm:text-3xl font-black font-cairo mb-2">نشر طلب مدرس جديد 📝</h1>
        <p class="text-xs sm:text-sm text-slate-300">امشِ على الحقول المنظمة لمنع أي طلب عشوائي وضمان حصولك على أفضل عروض المعلمين.</p>
      </div>

      <!-- FORM CARD -->
      <form (ngSubmit)="onSubmit()" class="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
        
        <!-- Subject & Grade -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">المادة الدراسية *</label>
            <select [(ngModel)]="subject" name="subject" required class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500">
              <option value="" disabled selected>اختر المادة الدراسية</option>
              <option value="الرياضيات">الرياضيات</option>
              <option value="الفيزياء">الفيزياء</option>
              <option value="الكيمياء">الكيمياء</option>
              <option value="اللغة الإنجليزية">اللغة الإنجليزية</option>
              <option value="اللغة العربية">اللغة العربية</option>
              <option value="الأحياء">الأحياء</option>
              <option value="العلوم">العلوم</option>
              <option value="الدراسات الاجتماعية">الدراسات الاجتماعية</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">الصف / المرحلة الدراسية *</label>
            <select [(ngModel)]="gradeLevel" name="gradeLevel" required class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500">
              <option value="" disabled selected>اختر المرحلة الدراسية</option>
              <option value="الثانوية العامة - الصف الثالث">الثانوية العامة - الصف الثالث</option>
              <option value="الثانوية العامة - الصف الثاني">الثانوية العامة - الصف الثاني</option>
              <option value="الثانوية العامة - الصف الأول">الثانوية العامة - الصف الأول</option>
              <option value="المرحلة الإعدادية - الصف الثالث">المرحلة الإعدادية - الصف الثالث</option>
              <option value="المرحلة الإعدادية - الصف الثاني">المرحلة الإعدادية - الصف الثاني</option>
              <option value="المرحلة الإعدادية - الصف الأول">المرحلة الإعدادية - الصف الأول</option>
              <option value="المرحلة الابتدائية">المرحلة الابتدائية</option>
            </select>
          </div>
        </div>

        <!-- Session Type & Budget -->
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">نوع السيشن *</label>
            <select [(ngModel)]="sessionType" name="sessionType" required class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500">
              <option value="individual">فردي (1-on-1)</option>
              <option value="group">مجموعة طلاب</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">الحد الأقصى للميزانية (لكل سيشن) *</label>
            <div class="relative">
              <input type="number" [(ngModel)]="budgetPerSession" name="budgetPerSession" min="50" max="1000" step="10" required class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 pl-12 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500">
              <span class="absolute left-3 top-3 text-xs font-black text-indigo-600">ج.م</span>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">مدة الحصة *</label>
            <select [(ngModel)]="sessionDurationMinutes" name="sessionDurationMinutes" required class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500">
              <option [ngValue]="30">30 دقيقة</option>
              <option [ngValue]="60">60 دقيقة (ساعة كاملة)</option>
              <option [ngValue]="90">90 دقيقة (ساعة ونصف)</option>
              <option [ngValue]="120">120 دقيقة (ساعتان)</option>
            </select>
          </div>
        </div>

        <!-- Number of Students & Preferred Days -->
        <div class="space-y-3">
          <label class="block text-xs font-bold text-slate-700">الأيام المفضلة لإعطاء الحصص *</label>
          <div class="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <label *ngFor="let day of allDays" class="flex items-center gap-2 p-2.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 cursor-pointer hover:bg-indigo-50 transition-colors">
              <input type="checkbox" [checked]="isDaySelected(day)" (change)="toggleDay(day)" class="w-4 h-4 accent-indigo-600 rounded">
              {{ day }}
            </label>
          </div>
        </div>

        <!-- Preferred Time Window -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">الوقت المفضل (من) *</label>
            <input type="time" [(ngModel)]="preferredTimeFrom" name="preferredTimeFrom" required class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800">
          </div>
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">الوقت المفضل (إلى) *</label>
            <input type="time" [(ngModel)]="preferredTimeTo" name="preferredTimeTo" required class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800">
          </div>
        </div>

        <!-- Additional Details -->
        <div>
          <label class="block text-xs font-bold text-slate-700 mb-2">تفاصيل واحتياجات إضافية</label>
          <textarea [(ngModel)]="additionalDetails" name="additionalDetails" rows="4" placeholder="مثال: التركيز على حل الاختبارات، تجميع القوانين الصعبة..." class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-800 focus:ring-2 focus:ring-indigo-500"></textarea>
        </div>

        <!-- Submit CTA -->
        <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-4">
          <button type="button" (click)="router.navigate(['/student/posts'])" class="px-6 py-3 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl">
            إلغاء
          </button>
          <button type="submit" class="px-8 py-3.5 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-700 hover:to-indigo-800 text-white text-xs font-black rounded-xl shadow-lg shadow-indigo-200 transition-all">
            نشر البوست الآن 🚀
          </button>
        </div>

      </form>

    </div>
  `
})
export class StudentCreatePostComponent {
  postService = inject(PostService);
  authService = inject(AuthService);
  router = inject(Router);

  subject: string = 'الرياضيات';
  gradeLevel: string = 'الثانوية العامة - الصف الثالث';
  sessionType: SessionType = 'individual';
  budgetPerSession: number = 150;
  sessionDurationMinutes: number = 60;
  studentCount: number = 1;
  preferredDays: string[] = ['السبت', 'الإثنين'];
  preferredTimeFrom: string = '18:00';
  preferredTimeTo: string = '20:00';
  additionalDetails: string = '';

  allDays: string[] = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

  isDaySelected(day: string): boolean {
    return this.preferredDays.includes(day);
  }

  toggleDay(day: string) {
    if (this.isDaySelected(day)) {
      this.preferredDays = this.preferredDays.filter(d => d !== day);
    } else {
      this.preferredDays.push(day);
    }
  }

  onSubmit() {
    if (!this.subject || !this.gradeLevel || this.preferredDays.length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'يرجى مكمل البيانات الحقول المطلوبة',
        text: 'تأكد من اختيار المادة والمرحلة الدراسية ويوم واحد على الأقل.',
        confirmButtonColor: '#4c007e'
      });
      return;
    }

    const user = this.authService.currentUser();

    this.postService.createPost({
      studentId: user?.id || 'usr_student_1',
      studentName: user?.name || 'رحاب كمال',
      studentAvatar: user?.avatar,
      subject: this.subject,
      gradeLevel: this.gradeLevel,
      sessionType: this.sessionType,
      budgetPerSession: this.budgetPerSession,
      sessionDurationMinutes: this.sessionDurationMinutes,
      studentCount: this.studentCount,
      preferredDays: this.preferredDays,
      preferredTimeFrom: this.preferredTimeFrom,
      preferredTimeTo: this.preferredTimeTo,
      additionalDetails: this.additionalDetails
    }).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'تم نشر طلبك بنجاح!',
          text: 'بوستك الآن نشط وسيصلك إشعارات فورية بعروض المعلمين المعتمدين.',
          confirmButtonText: 'الانتقال لبوستاتي',
          confirmButtonColor: '#4c007e'
        }).then(() => {
          this.router.navigate(['/student/posts']);
        });
      },
      error: (err: any) => {
        const msg = err?.error?.message || 'حدث خطأ ما أثناء الاتصال بالخادم، يرجى المحاولة لاحقاً.';
        Swal.fire({
          icon: 'warning',
          title: 'تنبيه تعارض المواعيد ⚠️',
          text: msg,
          confirmButtonColor: '#4c007e'
        });
      }
    });
  }
}

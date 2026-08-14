import { Component, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/user.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-[90vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 font-cairo">
      <div class="max-w-xl w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-xl">
        
        <!-- Logo & Header -->
        <div class="text-center space-y-3">
          <a routerLink="/" class="inline-block space-y-2">
            <img src="/logo3.png" alt="Logo" class="h-14 w-auto object-contain mx-auto transition-transform hover:scale-105">
            <img src="/projectname.png" alt="Easy Learn" class="h-7 w-auto object-contain mx-auto">
          </a>
          <h2 class="text-xl font-black text-slate-900 mt-2">إنشاء حساب جديد</h2>
          <p class="text-xs text-slate-500 font-medium">حدد نوع الحساب ثم أكمل البيانات للبدء فوراً.</p>
        </div>

        <!-- ROLE TAB SELECTOR -->
        <div class="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-black">
          <button
            type="button"
            (click)="selectedRole = 'student'"
            [class.bg-white]="selectedRole === 'student'"
            [class.text-indigo-600]="selectedRole === 'student'"
            [class.shadow-sm]="selectedRole === 'student'"
            class="py-3 rounded-xl transition-all flex items-center justify-center gap-1.5"
          >
            <span>👨‍🎓 طالب</span>
          </button>

          <button
            type="button"
            (click)="selectedRole = 'teacher'"
            [class.bg-white]="selectedRole === 'teacher'"
            [class.text-indigo-600]="selectedRole === 'teacher'"
            [class.shadow-sm]="selectedRole === 'teacher'"
            class="py-3 rounded-xl transition-all flex items-center justify-center gap-1.5"
          >
            <span>👨‍🏫 معلم</span>
          </button>

          <button
            type="button"
            (click)="selectedRole = 'parent'"
            [class.bg-white]="selectedRole === 'parent'"
            [class.text-indigo-600]="selectedRole === 'parent'"
            [class.shadow-sm]="selectedRole === 'parent'"
            class="py-3 rounded-xl transition-all flex items-center justify-center gap-1.5"
          >
            <span>👨‍👩‍👧 ولي أمر</span>
          </button>
        </div>

        <!-- REGISTER FORM -->
        <form (ngSubmit)="onSubmit()" class="space-y-4">
          
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">الاسم الكامل *</label>
            <input
              type="text"
              [(ngModel)]="name"
              name="name"
              required
              placeholder="مثال: د. أحمد منصور"
              class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
            >
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">البريد الإلكتروني *</label>
              <input
                type="email"
                [(ngModel)]="email"
                name="email"
                required
                placeholder="name@example.com"
                class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
              >
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-1">رقم الهاتف *</label>
              <input
                type="tel"
                [(ngModel)]="phone"
                name="phone"
                required
                placeholder="01012345678"
                class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
              >
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1">كلمة المرور *</label>
            <input
              type="password"
              [(ngModel)]="password"
              name="password"
              required
              placeholder="أدخل كلمة مرور قوية (على الأقل 6 أحرف)"
              class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500"
            >
          </div>

          <div *ngIf="selectedRole === 'student'">
            <label class="block text-xs font-bold text-slate-700 mb-1">المرحلة الدراسية *</label>
            <select [(ngModel)]="gradeLevel" name="gradeLevel" class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800">
              <option value="الثانوية العامة - الصف الثالث">الثانوية العامة - الصف الثالث</option>
              <option value="الثانوية العامة - الصف الثاني">الثانوية العامة - الصف الثاني</option>
              <option value="المرحلة الإعدادية">المرحلة الإعدادية</option>
              <option value="المرحلة الابتدائية">المرحلة الابتدائية</option>
            </select>
          </div>

          <div *ngIf="selectedRole === 'teacher'">
            <label class="block text-xs font-bold text-slate-700 mb-1">المادة والتخصص الرئيسي *</label>
            <input type="text" [(ngModel)]="subject" name="subject" placeholder="مثال: الرياضيات والفيزياء" class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-bold text-slate-800">
          </div>

          <button
            type="submit"
            [disabled]="isLoading"
            class="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2"
          >
            <span *ngIf="!isLoading">إنشاء الحساب الآن 🚀</span>
            <span *ngIf="isLoading">جاري إنشاء الحساب والتحويل... ⏳</span>
          </button>

        </form>

        <!-- Login Link -->
        <div class="text-center pt-2 border-t border-slate-100">
          <p class="text-xs text-slate-500 font-medium">
            لديك حساب بالفعل؟
            <a routerLink="/auth/login" class="font-bold text-indigo-600 hover:underline">تسجيل الدخول</a>
          </p>
        </div>

      </div>
    </div>
  `
})
export class RegisterComponent {
  authService = inject(AuthService);
  router = inject(Router);
  ngZone = inject(NgZone);

  selectedRole: UserRole = 'student';
  name: string = '';
  email: string = '';
  phone: string = '';
  password: string = '';
  gradeLevel: string = 'الثانوية العامة - الصف الثالث';
  subject: string = 'الرياضيات';
  isLoading: boolean = false;

  onSubmit() {
    if (!this.name || !this.email || !this.password) {
      Swal.fire({ icon: 'warning', title: 'تنبيه', text: 'يرجى ملء كافة الحقول المطلوبة' });
      return;
    }

    this.isLoading = true;

    this.authService.register({
      name: this.name,
      email: this.email,
      password: this.password,
      role: this.selectedRole,
      phone: this.phone,
      gradeLevel: this.selectedRole === 'student' ? this.gradeLevel : undefined,
      subject: this.selectedRole === 'teacher' ? this.subject : undefined
    }).subscribe({
      next: (res) => {
        this.isLoading = false;
        const user = res.user || res.data?.user || res.data;
        const roleToRedirect = user?.role || this.selectedRole;

        if (user) {
          this.authService.currentUser.set(user);
          localStorage.setItem('learnhub_user', JSON.stringify(user));
        }

        this.cleanupAndNavigate(roleToRedirect);
      },
      error: (err) => {
        this.isLoading = false;

        const isEmailTaken = err?.status === 422 && (err?.error?.errors?.email || JSON.stringify(err?.error).includes('already been taken'));

        if (isEmailTaken) {
          Swal.fire({
            icon: 'warning',
            title: 'هذا البريد الإلكتروني مسجل بالفعل ⚠️',
            text: 'يوجد حساب مُسجل مسبقاً بهذا البريد الإلكتروني على منصة إيزي ليرن. يمكنك تسجيل الدخول إلى حسابك مباشرة.',
            showCancelButton: true,
            confirmButtonColor: '#4c007e',
            cancelButtonColor: '#64748b',
            confirmButtonText: 'الانتقال لصفحة تسجيل الدخول 🔑',
            cancelButtonText: 'إلغاء'
          }).then((result) => {
            if (result.isConfirmed) {
              this.ngZone.run(() => {
                this.router.navigateByUrl('/auth/login');
              });
            }
          });
        } else {
          const message = err?.error?.message || 'تعذر إنشاء الحساب حالياً. يرجى التحقق من البيانات والمحاولة مجدداً.';
          Swal.fire({
            icon: 'error',
            title: 'فشل إنشاء الحساب',
            text: message,
            confirmButtonColor: '#4c007e'
          });
        }
      }
    });
  }

  selectRoleAndNavigate(role: UserRole) {
    this.selectedRole = role;
  }


  private cleanupAndNavigate(role: UserRole) {
    if (Swal.isVisible()) {
      Swal.close();
    }
    document.body.classList.remove('swal2-shown', 'swal2-height-auto');
    document.body.style.overflow = '';
    document.body.style.pointerEvents = '';

    const targetRoute = this.getDashboardRoute(role);

    this.ngZone.run(() => {
      this.router.navigateByUrl(targetRoute).then(() => {
        const Toast = Swal.mixin({
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2500,
          timerProgressBar: true
        });
        Toast.fire({
          icon: 'success',
          title: 'تم الإنتقال إلى لوحة التحكم بنجاح! 🚀'
        });
      });
    });
  }

  private getDashboardRoute(role: UserRole): string {
    switch (role) {
      case 'student': return '/student/dashboard';
      case 'teacher': return '/teacher/dashboard';
      case 'parent': return '/parent/dashboard';
      case 'admin': return '/admin/dashboard';
      default: return '/teacher/dashboard';
    }
  }
}



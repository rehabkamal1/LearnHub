import { Component, inject, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { UserRole } from '../../../core/models/user.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 bg-slate-50 font-cairo">
      <div class="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-xl">
        
        <!-- Logo & Title -->
        <div class="text-center space-y-3">
          <a routerLink="/" class="inline-block space-y-2">
            <img src="/logo3.png" alt="Logo" class="h-14 w-auto object-contain mx-auto transition-transform hover:scale-105">
            <img src="/projectname.png" alt="Easy Learn" class="h-7 w-auto object-contain mx-auto">
          </a>
          <h2 class="text-2xl font-black text-slate-900">تسجيل الدخول إلى حسابك</h2>
          <p class="text-xs text-slate-500 font-medium">مرحباً بعودتك! أدخل بريدك الإلكتروني وكلمة المرور للمتابعة.</p>
        </div>

        <!-- LOGIN FORM -->
        <form (ngSubmit)="onSubmit()" class="space-y-5">
          
          <div>
            <label class="block text-xs font-bold text-slate-700 mb-1.5">البريد الإلكتروني *</label>
            <input
              type="email"
              [(ngModel)]="email"
              name="email"
              required
              placeholder="example@mail.com"
              class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            >
          </div>

          <div>
            <div class="flex items-center justify-between mb-1.5">
              <label class="block text-xs font-bold text-slate-700">كلمة المرور *</label>
              <a href="#" class="text-[11px] font-bold text-indigo-600 hover:underline">نسيت كلمة المرور؟</a>
            </div>
            <input
              type="password"
              [(ngModel)]="password"
              name="password"
              required
              placeholder="••••••••"
              class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all"
            >
          </div>

          <button
            type="submit"
            [disabled]="isLoading"
            class="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black shadow-lg shadow-indigo-200 transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2"
          >
            <span *ngIf="!isLoading">تسجيل الدخول 🚀</span>
            <span *ngIf="isLoading" class="animate-spin text-lg">⏳</span>
          </button>

        </form>

        <!-- Register Link -->
        <div class="text-center pt-4 border-t border-slate-100">
          <p class="text-xs text-slate-500 font-medium">
            ليس لديك حساب بعد؟
            <a routerLink="/auth/register" class="font-bold text-indigo-600 hover:underline">إنشاء حساب جديد</a>
          </p>
        </div>


      </div>
    </div>
  `
})
export class LoginComponent {
  authService = inject(AuthService);
  router = inject(Router);
  ngZone = inject(NgZone);

  email: string = '';
  password: string = '';
  isLoading: boolean = false;

  onSubmit() {
    if (!this.email || !this.password) {
      Swal.fire({
        icon: 'warning',
        title: 'تنبيه ⚠️',
        text: 'يرجى كتابة البريد الإلكتروني وكلمة المرور بشكل صحيح.',
        confirmButtonColor: '#4c007e',
        confirmButtonText: 'حسناً'
      });
      return;
    }

    this.isLoading = true;

    this.authService.login({ email: this.email.trim(), password: this.password }).subscribe({
      next: (res) => {
        this.isLoading = false;
        const user = res.user || res.data?.user || res.data;
        const role = user?.role || 'teacher';

        if (user) {
          this.authService.currentUser.set(user);
          localStorage.setItem('learnhub_user', JSON.stringify(user));
        }

        this.cleanupAndNavigate(role, user?.name);
      },
      error: (err) => {
        this.isLoading = false;
        const errorMsg = err?.error?.message || 'البريد الإلكتروني أو كلمة المرور غير صحيحة. يرجى التأكد وإعادة المحاولة.';
        Swal.fire({
          icon: 'error',
          title: 'خطأ في تسجيل الدخول ⚠️',
          text: errorMsg,
          confirmButtonColor: '#4c007e',
          confirmButtonText: 'إعادة المحاولة'
        });
      }
    });
  }

  private cleanupAndNavigate(role: UserRole, userName?: string) {
    const targetRoute = this.getDashboardRoute(role);

    Swal.fire({
      icon: 'success',
      title: 'تم تسجيل الدخول بنجاح! 🚀',
      text: userName ? `أهلاً بك مجدداً، ${userName}!` : 'مرحباً بك في منصة إيزي ليرن.',
      confirmButtonColor: '#4c007e',
      confirmButtonText: 'الانتقال إلى لوحة التحكم 🚀',
      timer: 1800,
      timerProgressBar: true,
      allowOutsideClick: false
    }).then(() => {
      this.ngZone.run(() => {
        this.router.navigateByUrl(targetRoute);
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


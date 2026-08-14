import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, Router } from '@angular/router';
import { NavbarComponent } from '../components/navbar/navbar.component';
import { BottomNavComponent } from '../components/bottom-nav/bottom-nav.component';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, NavbarComponent, BottomNavComponent],
  template: `
    <div class="min-h-screen flex flex-col bg-slate-50">
      <app-navbar></app-navbar>

      <main class="flex-1">
        <router-outlet></router-outlet>
      </main>

      <!-- Footer Section (Only for Guests) -->
      <footer *ngIf="!authService.currentUser()" class="bg-slate-950 text-white border-t border-slate-800/80 pt-16 pb-24 md:pb-12 mt-20 relative overflow-hidden">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
            <div class="md:col-span-2 space-y-4">
              <div class="flex items-center gap-3">
                <img src="/logo3.png" alt="Logo" class="h-12 w-auto object-contain">
                <img src="/projectname.png" alt="Easy Learn Logo" class="h-8 w-auto object-contain brightness-0 invert" style="filter: brightness(0) invert(1);">
              </div>
              <p class="text-xs sm:text-sm text-slate-400 max-w-md leading-relaxed">
                منصة إيزي ليرن التعليمية الذكية الرائدة لربط الطلاب وأولياء الأمور بنخبة من أفضل المعلمين المعتمدين في مصر والوطن العربي مع تجربة حجز وتقييمات موثقة ومتابعة شاملة.
              </p>
            </div>
            <div>
              <h5 class="text-xs font-black uppercase tracking-wider text-amber-400 mb-4">روابط سريعة</h5>
              <ul class="space-y-2.5 text-xs font-semibold text-slate-300">
                <li><a routerLink="/" class="hover:text-indigo-400 transition-colors">الرئيسية</a></li>
                <li><a routerLink="/teachers" class="hover:text-indigo-400 transition-colors">دليل المدرسين المعتمدين</a></li>
                <li><a routerLink="/student/posts/create" class="hover:text-indigo-400 transition-colors">طلب مدرس خاص جديد</a></li>
              </ul>
            </div>
            <div>
              <h5 class="text-xs font-black uppercase tracking-wider text-amber-400 mb-4">الدعم والخدمات</h5>
              <ul class="space-y-2.5 text-xs font-semibold text-slate-300">
                <li><a href="#" class="hover:text-indigo-400 transition-colors">الأسئلة الشائعة والتحقق</a></li>
                <li><a href="#" class="hover:text-indigo-400 transition-colors">سياسة الحصص والتقييمات الموثقة</a></li>
                <li><a href="#" class="hover:text-indigo-400 transition-colors">الدعم الفني والشكاوى</a></li>
              </ul>
            </div>
          </div>
          <div class="pt-8 border-t border-slate-800/80 text-center text-xs text-slate-500 font-medium">
            جميع الحقوق محفوظة © 2026 منصة إيزي ليرن التعليمية • Easy Learn
          </div>
        </div>
      </footer>

      <!-- Bottom Nav for Mobile -->
      <app-bottom-nav></app-bottom-nav>
    </div>
  `
})
export class PublicLayoutComponent implements OnInit {
  authService = inject(AuthService);
  router = inject(Router);

  ngOnInit() {
    this.redirectIfLoggedIn();
  }

  private redirectIfLoggedIn() {
    const user = this.authService.currentUser();
    const currentUrl = this.router.url;

    // If user is logged in and lands on public pages (except auth login/register page), redirect to dashboard
    if (user && !currentUrl.includes('/auth/')) {
      const role = (user.role || 'student').toLowerCase();
      this.router.navigate([`/${role}/dashboard`]);
    }
  }
}

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <footer class="bg-slate-900 text-slate-300 border-t border-slate-800 pt-16 pb-12 font-cairo">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          <!-- Column 1: Brand Info -->
          <div class="lg:col-span-2 space-y-4">
            <div class="flex items-center gap-2.5">
              <img src="/logo3.png" alt="Easy Learn Logo" class="h-10 w-auto object-contain">
              <img src="/projectname.png" alt="Easy Learn" class="h-6 w-auto object-contain brightness-0 invert" style="filter: brightness(0) invert(1);">
            </div>

            <p class="text-xs text-slate-400 font-medium leading-relaxed max-w-sm">
              المنصة التعليمية الذكية التي تربط الطلاب وأولياء الأمور بنخبة من المدرسين المعتمدين، مع إمكانية نشر الطلبات وحجز الحصص بسهولة وأمان.
            </p>

            <div class="flex items-center gap-3 pt-2">
              <a href="#" class="w-9 h-9 rounded-xl bg-slate-800 hover:bg-indigo-600 text-white flex items-center justify-center text-xs transition-colors">Facebook</a>
              <a href="#" class="w-9 h-9 rounded-xl bg-slate-800 hover:bg-indigo-600 text-white flex items-center justify-center text-xs transition-colors">Instagram</a>
              <a href="#" class="w-9 h-9 rounded-xl bg-slate-800 hover:bg-indigo-600 text-white flex items-center justify-center text-xs transition-colors">LinkedIn</a>
            </div>
          </div>

          <!-- Column 2: Platform -->
          <div class="space-y-3">
            <h4 class="text-sm font-extrabold text-white">المنصة (Platform)</h4>
            <ul class="space-y-2 text-xs font-bold text-slate-400">
              <li><a routerLink="/teachers" class="hover:text-indigo-400 transition-colors">المدرسين والمعلمين</a></li>
              <li><a routerLink="/teachers" class="hover:text-indigo-400 transition-colors">المواد الدراسية</a></li>
              <li><a routerLink="/" class="hover:text-indigo-400 transition-colors">كيف تعمل المنصة</a></li>
              <li><a routerLink="/student/posts/create" class="hover:text-indigo-400 transition-colors">انشر طلب خاص</a></li>
            </ul>
          </div>

          <!-- Column 3: Support -->
          <div class="space-y-3">
            <h4 class="text-sm font-extrabold text-white">الدعم (Support)</h4>
            <ul class="space-y-2 text-xs font-bold text-slate-400">
              <li><a href="#" class="hover:text-indigo-400 transition-colors">مركز المساعدة</a></li>
              <li><a href="#" class="hover:text-indigo-400 transition-colors">تواصل معنا</a></li>
              <li><a href="#" class="hover:text-indigo-400 transition-colors">الأسئلة الشائعة (FAQ)</a></li>
            </ul>
          </div>

          <!-- Column 4: Legal -->
          <div class="space-y-3">
            <h4 class="text-sm font-extrabold text-white">القانونية (Legal)</h4>
            <ul class="space-y-2 text-xs font-bold text-slate-400">
              <li><a href="#" class="hover:text-indigo-400 transition-colors">سياسة الخصوصية</a></li>
              <li><a href="#" class="hover:text-indigo-400 transition-colors">الشروط والأحكام</a></li>
            </ul>
          </div>

        </div>

        <!-- Copyright Bottom -->
        <div class="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 font-bold gap-4">
          <p>© 2026 إيزي ليرن. جميع الحقوق محفوظة.</p>
          <div class="flex items-center gap-4">
            <span class="text-emerald-400 font-bold">● جميع الأنظمة تعمل بانتظام</span>
          </div>
        </div>

      </div>
    </footer>
  `
})
export class FooterComponent {}

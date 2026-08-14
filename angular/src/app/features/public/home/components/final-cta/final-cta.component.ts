import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-final-cta',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="py-16 sm:py-24 bg-gradient-to-b from-slate-50 to-indigo-50/70 border-t border-slate-200/60 text-center relative overflow-hidden">
      
      <!-- Subtle Glows -->
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-indigo-500/10 blur-[100px] rounded-full pointer-events-none"></div>

      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-6">
        
        <span class="inline-block px-3.5 py-1.5 rounded-full bg-indigo-100 text-indigo-800 text-xs font-black">
          🚀 الانضمام مجاني وبسيط
        </span>

        <h2 class="text-3xl sm:text-5xl font-black text-slate-900 font-cairo leading-tight">
          ابدأ رحلتك التعليمية مع LearnHub اليوم!
        </h2>

        <p class="text-base sm:text-lg text-slate-600 font-medium max-w-2xl mx-auto leading-relaxed">
          ابحث عن المدرس المناسب لتفوقك الدراسي، أو انضم إلى مجتمع معلمين LearnHub وابدأ في تقديم حصصك الخاصة بسهولة.
        </p>

        <div class="pt-4 flex flex-wrap items-center justify-center gap-4">
          <a routerLink="/teachers" class="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center gap-2">
            <span>أبحث عن مدرس الآن</span>
            <span>🔍</span>
          </a>

          <a routerLink="/auth/register" class="px-8 py-4 bg-white hover:bg-slate-50 text-slate-900 font-extrabold text-sm sm:text-base rounded-2xl border border-slate-200 shadow-sm transition-all flex items-center gap-2">
            <span>انضم كمدرس 👨‍🏫</span>
          </a>
        </div>

      </div>
    </section>
  `
})
export class FinalCtaComponent {}

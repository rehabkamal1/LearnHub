import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-hero-section',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="relative bg-gradient-to-br from-brand-900 via-brand-800 to-indigo-900 text-white pt-10 pb-16 lg:pt-16 lg:pb-24 overflow-hidden rounded-b-[40px] shadow-2xl font-cairo" dir="rtl">
      
      <!-- Background Wave Contour Lines SVG Pattern -->
      <div class="absolute inset-0 opacity-15 pointer-events-none">
        <svg class="w-full h-full" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 800" preserveAspectRatio="none">
          <path fill="none" stroke="currentColor" stroke-width="2" d="M-100,200 C300,100 600,400 900,150 C1200,-100 1500,300 1800,200" />
          <path fill="none" stroke="currentColor" stroke-width="1.5" d="M-100,350 C250,200 550,500 850,250 C1150,0 1450,400 1750,300" />
          <path fill="none" stroke="currentColor" stroke-width="1" d="M-100,500 C200,300 500,600 800,350 C1100,100 1400,500 1700,400" />
        </svg>
      </div>

      <!-- Ambient Glow Blobs -->
      <div class="absolute top-1/4 right-10 w-96 h-96 bg-brand-500/20 blur-[130px] rounded-full pointer-events-none"></div>
      <div class="absolute bottom-10 left-10 w-80 h-80 bg-amber-400/15 blur-[120px] rounded-full pointer-events-none"></div>

      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <!-- Text & CTAs (RTL Layout) -->
          <div class="lg:col-span-7 space-y-6 text-right">
            
            <!-- Category Badge -->
            <div class="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-950/80 border border-brand-700/50 text-brand-200 text-xs font-extrabold shadow-sm">
              <span class="flex h-2 w-2 rounded-full bg-amber-400 animate-pulse"></span>
              <span>المنصة التعليمية الأولى أونلاين في الوطن العربي</span>
            </div>

            <!-- Big Bold Title -->
            <h1 class="text-3xl sm:text-5xl lg:text-6xl font-black leading-[1.15] text-white tracking-tight">
              أفضل المنصات التعليمية <br />
              <span class="text-amber-300">المتاحة عبر الإنترنت</span>
            </h1>

            <!-- Subtitle -->
            <p class="text-base sm:text-lg text-brand-100 font-medium max-w-xl leading-relaxed">
              دروس تفاعلية أونلاين مع أفضل المعلمين الخبراء. انضم لأكثر من 50,000 طالب وابدأ أول جلسة تعليمية بكل سهولة.
            </p>

            <!-- Main CTA Buttons -->
            <div class="pt-3 flex flex-wrap items-center gap-4">
              <a routerLink="/teachers" class="px-8 py-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm sm:text-base rounded-full shadow-lg shadow-amber-400/20 transition-all hover:scale-105 active:scale-95 flex items-center gap-2">
                <span>ابدأ الآن مجاناً</span>
                <span class="text-lg">⚡</span>
              </a>

              <a routerLink="/auth/register" class="px-8 py-4 bg-brand-700/90 hover:bg-brand-600 text-white font-bold text-sm sm:text-base rounded-full border border-brand-600/60 shadow-sm transition-all hover:border-brand-500 flex items-center gap-2">
                <span>انضم كمدرس 👨‍🏫</span>
              </a>
            </div>

            <!-- 3 Stat Counter Pills (Matching Figma Design) -->
            <div class="pt-8 border-t border-brand-800/80 grid grid-cols-3 gap-4 text-center max-w-lg">
              <div class="bg-brand-950/60 border border-brand-700/50 p-3 rounded-2xl">
                <span class="text-2xl sm:text-3xl font-black text-white block font-cairo">270+</span>
                <span class="text-[11px] text-brand-200 font-bold">معلم موثق</span>
              </div>

              <div class="bg-brand-950/60 border border-brand-700/50 p-3 rounded-2xl">
                <span class="text-2xl sm:text-3xl font-black text-white block font-cairo">5550+</span>
                <span class="text-[11px] text-brand-200 font-bold">حصة مكتملة</span>
              </div>

              <div class="bg-brand-950/60 border border-brand-700/50 p-3 rounded-2xl">
                <span class="text-2xl sm:text-3xl font-black text-white block font-cairo">330+</span>
                <span class="text-[11px] text-brand-200 font-bold">مادة مجهزة</span>
              </div>
            </div>

          </div>

          <!-- Hero Image with 3D Floating Badges (Matching Figma Design) -->
          <div class="lg:col-span-5 relative flex justify-center lg:justify-end">
            <div class="relative w-full max-w-md">
              
              <!-- Student Showcase Photo -->
              <div class="relative z-10 rounded-3xl overflow-hidden border-4 border-brand-600/40 shadow-2xl">
                <img 
                  src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&auto=format&fit=crop&q=80" 
                  alt="طالبة تتعلم عبر الإنترنت" 
                  class="w-full h-[420px] object-cover"
                >
                <div class="absolute inset-0 bg-gradient-to-t from-brand-950/80 via-transparent to-transparent"></div>
              </div>

              <!-- Floating 3D Badge 1 (Top Left) -->
              <div class="absolute -top-5 -left-5 bg-amber-400 text-slate-950 px-4 py-3 rounded-2xl font-black shadow-xl z-20 flex items-center gap-2 animate-bounce-slow">
                <span class="text-xl">⭐️</span>
                <div>
                  <span class="text-xs font-black block">4.9 / 5.0</span>
                  <span class="text-[10px] text-slate-800 font-bold">تقييم الطلاب</span>
                </div>
              </div>

              <!-- Floating 3D Badge 2 (Bottom Right) -->
              <div class="absolute -bottom-5 -right-5 bg-white text-slate-900 px-4 py-3 rounded-2xl font-black shadow-xl z-20 flex items-center gap-2 border border-slate-200">
                <div class="w-8 h-8 rounded-full bg-brand-100 text-brand-700 flex items-center justify-center font-bold">✓</div>
                <div>
                  <span class="text-xs font-black block text-brand-700">بث مباشر تفاعلي</span>
                  <span class="text-[10px] text-slate-500 font-bold">معلمك الخاص معك 1:1</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  `
})
export class HeroSectionComponent {}

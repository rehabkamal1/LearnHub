import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-how-it-works',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="py-16 sm:py-24 bg-slate-50/60 font-cairo" dir="rtl">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Section Header (Matching Figma Mockup) -->
        <div class="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span class="text-xs font-black text-indigo-700 uppercase tracking-widest bg-indigo-100/80 px-4 py-1.5 rounded-full border border-indigo-200">خطوات بسيطة وسريعة</span>
          <h2 class="text-3xl sm:text-4xl font-black text-slate-900 leading-tight">
            رحلتك التعليمية عبر الإنترنت أصبحت أسهل 🚀
          </h2>
          <p class="text-sm text-slate-500 font-medium leading-relaxed">
            ثلاث خطوات فقط تفصلك عن اختيار معلمك المعتمد والبدء في تلقي الدروس والتفوق الدراسي.
          </p>
        </div>

        <!-- 3 Step Circle Cards Grid (Matching Figma 01, 02, 03) -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
          
          <!-- Connecting Line (Desktop) -->
          <div class="hidden md:block absolute top-12 left-1/6 right-1/6 h-0.5 border-t-2 border-dashed border-indigo-200 z-0"></div>

          <!-- Step 01 -->
          <div class="bg-white border border-slate-200/90 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative z-10 text-center space-y-4">
            <div class="w-16 h-16 rounded-full bg-indigo-600 text-white font-black text-xl flex items-center justify-center mx-auto shadow-lg shadow-indigo-600/20">
              01
            </div>
            <h3 class="text-lg font-black text-slate-900">اختر المعلم والمادة</h3>
            <p class="text-xs text-slate-500 font-medium leading-relaxed">
              استعرض المدرسين المعتمدين، اطلِع على التقييمات وسعر الجلسة والمواد المتاحة بدقة.
            </p>
          </div>

          <!-- Step 02 -->
          <div class="bg-white border border-slate-200/90 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative z-10 text-center space-y-4">
            <div class="w-16 h-16 rounded-full bg-indigo-600 text-white font-black text-xl flex items-center justify-center mx-auto shadow-lg shadow-indigo-600/20">
              02
            </div>
            <h3 class="text-lg font-black text-slate-900">سجّل واحجز وقتك</h3>
            <p class="text-xs text-slate-500 font-medium leading-relaxed">
              حدد الموعد والأيام المناسبة لجدولك الدراسي ثم أكد حجز الجلسة بنقرة واحدة.
            </p>
          </div>

          <!-- Step 03 -->
          <div class="bg-white border border-slate-200/90 rounded-3xl p-8 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative z-10 text-center space-y-4">
            <div class="w-16 h-16 rounded-full bg-indigo-600 text-white font-black text-xl flex items-center justify-center mx-auto shadow-lg shadow-indigo-600/20">
              03
            </div>
            <h3 class="text-lg font-black text-slate-900">ابدأ التعلم والدرس المباشر</h3>
            <p class="text-xs text-slate-500 font-medium leading-relaxed">
              احضر جلستك التعليمية التفاعلية مباشرة مع معلمك المفضل واستمتع بتجربة تعلم ممتازة.
            </p>
          </div>

        </div>

      </div>
    </section>
  `
})
export class HowItWorksComponent {}

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-educational-news',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="py-16 sm:py-20 bg-white font-cairo" dir="rtl">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <!-- Header -->
        <div class="flex items-center justify-between mb-12">
          <div>
            <span class="text-xs font-black text-indigo-700 uppercase tracking-wide bg-indigo-50 px-3 py-1 rounded-full border border-indigo-100">مدونة LearnHub</span>
            <h2 class="text-3xl font-black text-slate-900 mt-2">أحدث المقالات والنصائح التعليمية</h2>
          </div>
          <button class="hidden sm:inline-flex items-center gap-2 text-xs font-black text-indigo-700 hover:underline">
            <span>تصفح جميع المقالات</span>
            <span>←</span>
          </button>
        </div>

        <!-- 3 Articles Cards Grid (Matching Figma Design) -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <!-- Article 1 -->
          <div class="bg-slate-50/70 border border-slate-200/80 rounded-3xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 space-y-4 group">
            <div class="overflow-hidden rounded-2xl h-48">
              <img 
                src="https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=500&auto=format&fit=crop&q=80" 
                alt="المذاكرة والتركيز" 
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              >
            </div>
            <div class="space-y-2">
              <span class="text-[11px] font-black text-indigo-700 bg-indigo-100/60 px-2.5 py-1 rounded-full">طرق المذاكرة</span>
              <h3 class="text-base font-black text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug">
                كيف تقيم فعالية جدولك الدراسي وتنظم وقت الامتحان؟
              </h3>
              <p class="text-xs text-slate-500 font-medium line-clamp-2">
                خطوات مجربة لرفع التركيز وتقليل التوتر أثناء التحضير للاختبارات النهائية.
              </p>
            </div>
            <div class="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-400 font-bold">
              <span>بسطام حسن • معلم لغة</span>
              <span>10 أغسطس 2026</span>
            </div>
          </div>

          <!-- Article 2 -->
          <div class="bg-slate-50/70 border border-slate-200/80 rounded-3xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 space-y-4 group">
            <div class="overflow-hidden rounded-2xl h-48">
              <img 
                src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=500&auto=format&fit=crop&q=80" 
                alt="الدروس التفاعلية" 
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              >
            </div>
            <div class="space-y-2">
              <span class="text-[11px] font-black text-indigo-700 bg-indigo-100/60 px-2.5 py-1 rounded-full">التعلم الرقمي</span>
              <h3 class="text-base font-black text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug">
                فوائد الجلسات التعليمية الفردية 1:1 مقارنة بالمجموعات
              </h3>
              <p class="text-xs text-slate-500 font-medium line-clamp-2">
                لماذا يفضل الطلاب الجلسات الخاصة للتركيز على نقاط الضعف وفهم المفهوم بشكل أصعب.
              </p>
            </div>
            <div class="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-400 font-bold">
              <span>د. منى إبراهيم</span>
              <span>8 أغسطس 2026</span>
            </div>
          </div>

          <!-- Article 3 -->
          <div class="bg-slate-50/70 border border-slate-200/80 rounded-3xl p-5 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all duration-300 space-y-4 group">
            <div class="overflow-hidden rounded-2xl h-48">
              <img 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=500&auto=format&fit=crop&q=80" 
                alt="المهارات المستقبلية" 
                class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              >
            </div>
            <div class="space-y-2">
              <span class="text-[11px] font-black text-amber-700 bg-amber-100/60 px-2.5 py-1 rounded-full">نصائح للطلاب</span>
              <h3 class="text-base font-black text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug">
                بناء عادات يومية صحية للمذاكرة بدون إجهاد نفسي
              </h3>
              <p class="text-xs text-slate-500 font-medium line-clamp-2">
                نصائح بسيطة لتنظيم وقت النوم وتفادي التسويف أثناء الدراسة لطلاب المرحلة الثانوية.
              </p>
            </div>
            <div class="pt-3 border-t border-slate-200/80 flex items-center justify-between text-xs text-slate-400 font-bold">
              <span>أحمد خان • أخصائي تربوي</span>
              <span>5 أغسطس 2026</span>
            </div>
          </div>

        </div>
      </div>
    </section>
  `
})
export class EducationalNewsComponent {}

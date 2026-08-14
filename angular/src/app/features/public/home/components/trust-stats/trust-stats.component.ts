import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-trust-stats',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="py-16 sm:py-24 bg-slate-50 border-y border-slate-200/80 font-cairo overflow-hidden" dir="rtl">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <!-- Stats Column (RTL Left/Right) -->
          <div class="lg:col-span-6 space-y-8">
            <div>
              <span class="text-xs font-black text-indigo-700 uppercase tracking-widest bg-indigo-100/80 px-3.5 py-1.5 rounded-full border border-indigo-200">آراء وتقييمات الطلاب</span>
              <h2 class="text-3xl sm:text-4xl font-black text-slate-900 mt-3 leading-tight">
                محل ثقة المبدعين ومتفوقي الدراسة 🌟
              </h2>
              <p class="text-sm text-slate-500 font-medium leading-relaxed mt-2">
                حصلت منصة LearnHub على أعلى التقييمات الإيجابية من الطلاب في مختلف المراحل الدراسية لتميز الكادر التعليمي وسهولة استخدام النظام.
              </p>
            </div>

            <!-- 3 Vertical Big Stats (Matching Figma Design) -->
            <div class="space-y-6 pt-2">
              <div class="flex items-center gap-6 border-b border-slate-200 pb-5">
                <span class="text-4xl sm:text-5xl font-black text-indigo-900 font-cairo min-w-[120px]">95%</span>
                <div>
                  <h4 class="text-base font-black text-slate-900">نسبة نجاح وتفوق الطلاب</h4>
                  <p class="text-xs text-slate-500 font-medium">حقق الطلاب درجات عالية بعد الانضمام للجلسات الخاصة.</p>
                </div>
              </div>

              <div class="flex items-center gap-6 border-b border-slate-200 pb-5">
                <span class="text-4xl sm:text-5xl font-black text-indigo-900 font-cairo min-w-[120px]">1M+</span>
                <div>
                  <h4 class="text-base font-black text-slate-900">تقييمات إيجابية</h4>
                  <p class="text-xs text-slate-500 font-medium">ملاحظات حقيقية من الطلاب في جميع المواد الدراسية.</p>
                </div>
              </div>

              <div class="flex items-center gap-6">
                <span class="text-4xl sm:text-5xl font-black text-indigo-900 font-cairo min-w-[120px]">10K+</span>
                <div>
                  <h4 class="text-base font-black text-slate-900">معلم ومدرس معتمد</h4>
                  <p class="text-xs text-slate-500 font-medium">نخبة المعلمين في كافة التخصصات والمراحل الدراسية.</p>
                </div>
              </div>
            </div>

          </div>

          <!-- Student Image with Floating Testimonial Box (Matching Figma Design) -->
          <div class="lg:col-span-6 relative">
            <div class="relative max-w-md mx-auto">
              
              <!-- Main Photo -->
              <div class="rounded-3xl overflow-hidden shadow-2xl border-4 border-white">
                <img 
                  src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=600&auto=format&fit=crop&q=80" 
                  alt="طالبة متفوقة" 
                  class="w-full h-[450px] object-cover"
                >
              </div>

              <!-- Floating Glowing Testimonial Box -->
              <div class="absolute -bottom-6 -left-6 right-6 bg-white p-6 rounded-3xl shadow-2xl border border-slate-100 space-y-2">
                <div class="flex items-center gap-1 text-amber-400 text-sm">
                  <span>★</span><span>★</span><span>★</span><span>★</span><span>★</span>
                </div>
                <p class="text-xs text-slate-700 font-bold leading-relaxed">
                  "شكراً جزيلاً منصة LearnHub! حسّنت درجتي في مادة الرياضيات خلال 3 أسابيع فقط بفضل المتابعة المستمرة مع المعلم."
                </p>
                <div class="pt-1 flex items-center justify-between">
                  <span class="text-xs font-black text-slate-900">سارة أحمد • طالبة ثانوية عامة</span>
                  <span class="text-[10px] text-indigo-600 font-bold">تقييم موثق ✓</span>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  `
})
export class TrustStatsComponent {}

import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-stats-section',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="py-16 sm:py-20 bg-slate-50/60 border-y border-slate-200/60 my-12">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="text-center max-w-2xl mx-auto mb-10">
          <p class="text-xs font-extrabold tracking-wider text-indigo-600 uppercase font-cairo">أرقام ونسب الموثوقية</p>
          <h2 class="text-xl sm:text-2xl font-black text-slate-900 mt-1 font-cairo">آلاف الطلاب يجدون المدرسين المناسبين يومياً على LearnHub</h2>
        </div>

        <div class="grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8 text-center">
          
          <div class="space-y-1 p-4 rounded-2xl transition-transform hover:-translate-y-1">
            <div class="text-3xl sm:text-4xl font-black text-indigo-600 font-cairo">1,500+</div>
            <div class="text-xs sm:text-sm font-bold text-slate-700">معلم معتمد 👨‍🏫</div>
            <p class="text-[11px] text-slate-400 font-medium">تم فحص مؤهلاتهم بدقة</p>
          </div>

          <div class="space-y-1 p-4 rounded-2xl transition-transform hover:-translate-y-1">
            <div class="text-3xl sm:text-4xl font-black text-indigo-600 font-cairo">10,000+</div>
            <div class="text-xs sm:text-sm font-bold text-slate-700">طالب مسجل 👨‍🎓</div>
            <p class="text-[11px] text-slate-400 font-medium">في مختلف الصفوف الدراسية</p>
          </div>

          <div class="space-y-1 p-4 rounded-2xl transition-transform hover:-translate-y-1">
            <div class="text-3xl sm:text-4xl font-black text-indigo-600 font-cairo">25,000+</div>
            <div class="text-xs sm:text-sm font-bold text-slate-700">جلسة تعليمية 📚</div>
            <p class="text-[11px] text-slate-400 font-medium">تمت بنجاح وحصول النتيجة</p>
          </div>

          <div class="space-y-1 p-4 rounded-2xl transition-transform hover:-translate-y-1">
            <div class="text-3xl sm:text-4xl font-black text-amber-500 font-cairo">4.9 / 5</div>
            <div class="text-xs sm:text-sm font-bold text-slate-700">متوسط التقييم ⭐</div>
            <p class="text-[11px] text-slate-400 font-medium">بناءً على تقييمات الطلاب الحقيقية</p>
          </div>

        </div>

      </div>
    </section>
  `
})
export class StatsSectionComponent {}

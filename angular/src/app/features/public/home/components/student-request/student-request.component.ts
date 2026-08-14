import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-student-request',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="py-14 sm:py-18 bg-gradient-to-br from-indigo-900 via-slate-900 to-slate-950 text-white rounded-3xl mx-4 sm:mx-6 lg:mx-8 my-14 relative overflow-hidden shadow-2xl">
      <!-- Background Decorative Light -->
      <div class="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 blur-3xl rounded-full pointer-events-none"></div>

      <div class="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
        <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          <!-- Text Content -->
          <div class="lg:col-span-7 space-y-5 text-right">
            <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-extrabold border border-indigo-500/30">
              <span>💡 الخاصية الأكثر طلباً</span>
            </div>

            <h2 class="text-3xl sm:text-4xl font-black leading-tight font-cairo">
              مش لاقي المدرس المناسب؟ <br />
              <span class="text-indigo-400">انشر طلبك والمدرسون هيقدموا لك عروضهم!</span>
            </h2>

            <p class="text-sm sm:text-base text-slate-300 font-medium max-w-xl leading-relaxed">
              اكتب احتياجك مرة واحدة (المادة، الميزانية، والمواعيد المناسبة) ودع أفضل المدرسين المعتمدين يقدمون لك عروضهم مباشرة.
            </p>

            <div class="pt-2">
              <a routerLink="/student/posts/create" class="inline-flex items-center gap-2.5 px-7 py-4 bg-indigo-500 hover:bg-indigo-600 active:scale-[0.98] text-white font-black text-sm sm:text-base rounded-2xl shadow-lg shadow-indigo-500/30 transition-all">
                <span>أنشر طلبك الآن مجاناً</span>
                <span class="text-lg">✍️</span>
              </a>
            </div>
          </div>

          <!-- Student Request Visual Card -->
          <div class="lg:col-span-5 flex justify-center lg:justify-end">
            <div class="w-full max-w-md bg-slate-900/90 border border-slate-700/80 rounded-3xl p-6 shadow-2xl backdrop-blur-xl relative">
              
              <div class="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
                <div class="flex items-center gap-3">
                  <div class="w-10 h-10 rounded-full bg-indigo-600/20 text-indigo-400 flex items-center justify-center font-bold text-base">👦</div>
                  <div>
                    <h4 class="text-sm font-extrabold text-white font-cairo">طلب حصة رياضيات</h4>
                    <span class="text-[11px] text-slate-400 font-medium">طالب بالصف الأول الثانوي</span>
                  </div>
                </div>
                <span class="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 text-[11px] font-bold rounded-full border border-emerald-500/20">نشط الآن</span>
              </div>

              <!-- Details Grid -->
              <div class="space-y-2.5 text-xs text-slate-300">
                <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60">
                  <span class="text-slate-400 font-bold">المادة والدراسية:</span>
                  <span class="font-bold text-white">الرياضيات • Grade 10</span>
                </div>
                <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60">
                  <span class="text-slate-400 font-bold">الميزانية المستهدفة:</span>
                  <span class="font-extrabold text-emerald-400">150 ج.م / الجلسة</span>
                </div>
                <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60">
                  <span class="text-slate-400 font-bold">المواعيد المفضلة:</span>
                  <span class="font-bold text-white">السبت والاثنين (6:00 مساءً)</span>
                </div>
              </div>

              <!-- Teacher Interests Bar -->
              <div class="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
                <div class="flex items-center -space-x-2 space-x-reverse">
                  <img src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80" class="w-8 h-8 rounded-full border-2 border-slate-900 object-cover">
                  <img src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80" class="w-8 h-8 rounded-full border-2 border-slate-900 object-cover">
                  <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&auto=format&fit=crop&q=80" class="w-8 h-8 rounded-full border-2 border-slate-900 object-cover">
                </div>
                <span class="text-xs font-bold text-indigo-400">3 مدرسين قدموا عروضهم 🔥</span>
              </div>

            </div>
          </div>

        </div>
      </div>
    </section>
  `
})
export class StudentRequestComponent {}

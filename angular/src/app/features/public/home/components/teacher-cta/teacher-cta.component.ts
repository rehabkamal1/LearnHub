import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-teacher-cta',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="py-12 sm:py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="bg-indigo-50/60 border border-indigo-100 rounded-3xl p-6 sm:p-10 lg:p-12">
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <!-- Visual Dashboard Preview -->
            <div class="lg:col-span-6 order-2 lg:order-1">
              <div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-lg shadow-indigo-950/5 space-y-4">
                
                <div class="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div class="flex items-center gap-2">
                    <span class="w-3 h-3 rounded-full bg-rose-500"></span>
                    <span class="w-3 h-3 rounded-full bg-amber-500"></span>
                    <span class="w-3 h-3 rounded-full bg-emerald-500"></span>
                  </div>
                  <span class="text-xs font-bold text-slate-400">لوحة تحكم المعلم | Teacher Dashboard</span>
                </div>

                <!-- Earnings Widget Mockup -->
                <div class="grid grid-cols-2 gap-3">
                  <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span class="text-[11px] font-bold text-slate-400 block">أرباح الشهر الحالي</span>
                    <span class="text-base font-black text-indigo-900">8,450 ج.م</span>
                  </div>
                  <div class="bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <span class="text-[11px] font-bold text-slate-400 block">الحصص المحجوزة</span>
                    <span class="text-base font-black text-emerald-600">32 حصة</span>
                  </div>
                </div>

                <!-- Schedule Item Mockup -->
                <div class="bg-indigo-50/70 border border-indigo-100 p-3 rounded-xl flex items-center justify-between">
                  <div class="flex items-center gap-2.5">
                    <span class="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center text-xs font-bold">📅</span>
                    <div>
                      <h5 class="text-xs font-bold text-slate-900">حصة مراجعة لغة إنجليزية</h5>
                      <span class="text-[10px] text-slate-500 font-bold">اليوم • 5:00 مساءً</span>
                    </div>
                  </div>
                  <span class="px-2 py-0.5 bg-emerald-100 text-emerald-800 text-[10px] font-bold rounded-full">مؤكدة</span>
                </div>

              </div>
            </div>

            <!-- Content -->
            <div class="lg:col-span-6 order-1 lg:order-2 space-y-4 text-right">
              <span class="text-xs font-extrabold text-indigo-600 uppercase font-cairo tracking-wide">للمعلمين المحترفين</span>
              
              <h2 class="text-2xl sm:text-3xl font-black text-slate-900 font-cairo">
                هل أنت معلم وتريد زيادة دخلك واستقبال المزيد من الطلاب؟
              </h2>

              <p class="text-sm text-slate-600 font-medium leading-relaxed">
                شارك خبرتك العلمية، أنشئ ملفك التعريفي الموثق، حدد أسعار الجلسات والمواعيد المناسبة لك بكل حرية، وابدأ في استقبال الطلبات فوراً.
              </p>

              <div class="pt-2">
                <a routerLink="/auth/register" class="inline-flex items-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-extrabold text-xs sm:text-sm rounded-2xl shadow-md shadow-indigo-200 transition-all">
                  <span>انضم كمدرس الآن</span>
                  <span class="text-base">👨‍🏫</span>
                </a>
              </div>
            </div>

          </div>
        </div>

      </div>
    </section>
  `
})
export class TeacherCtaComponent {}

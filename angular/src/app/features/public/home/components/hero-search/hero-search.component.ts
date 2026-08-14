import { Component, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-hero-search',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 relative z-20">
      <div class="bg-white/95 backdrop-blur-md border border-slate-200/90 rounded-3xl p-4 sm:p-5 shadow-xl shadow-indigo-950/5">
        <form (ngSubmit)="onSearch()" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 items-center">
          
          <!-- Subject Selection -->
          <div class="space-y-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-100 transition-colors">
            <label class="text-[11px] font-bold text-slate-400 block font-cairo">المادة الدراسية</label>
            <div class="flex items-center gap-2">
              <span class="text-sm">📚</span>
              <select [(ngModel)]="selectedSubject" name="subject" class="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer">
                <option value="">جميع المواد الدراسية</option>
                <option value="math">الرياضيات</option>
                <option value="physics">الفيزياء</option>
                <option value="chemistry">الكيمياء</option>
                <option value="english">اللغة الإنجليزية</option>
                <option value="arabic">اللغة العربية</option>
                <option value="biology">الأحياء</option>
                <option value="cs">حاسب آلي وبرمجة</option>
                <option value="french">اللغة الفرنسية</option>
              </select>
            </div>
          </div>

          <!-- Grade Selection -->
          <div class="space-y-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-100 transition-colors">
            <label class="text-[11px] font-bold text-slate-400 block font-cairo">الصف الدراسي</label>
            <div class="flex items-center gap-2">
              <span class="text-sm">🎓</span>
              <select [(ngModel)]="selectedGrade" name="grade" class="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer">
                <option value="">كافة المراحل الدراسية</option>
                <option value="12">الصف الثالث الثانوي (الثانوية العامة)</option>
                <option value="11">الصف الثاني الثانوي</option>
                <option value="10">الصف الأول الثانوي</option>
                <option value="prep">المرحلة الإعدادية</option>
                <option value="primary">المرحلة الابتدائية</option>
              </select>
            </div>
          </div>

          <!-- Budget Filter -->
          <div class="space-y-1.5 px-3 py-2 bg-slate-50 hover:bg-slate-100/80 rounded-2xl border border-slate-100 transition-colors">
            <label class="text-[11px] font-bold text-slate-400 block font-cairo">الميزانية للجلسة</label>
            <div class="flex items-center gap-2">
              <span class="text-sm">💰</span>
              <select [(ngModel)]="selectedBudget" name="budget" class="w-full bg-transparent text-xs font-bold text-slate-800 focus:outline-none cursor-pointer">
                <option value="">أي ميزانية</option>
                <option value="100">أقل من 100 ج.م</option>
                <option value="200">حتى 200 ج.م</option>
                <option value="350">حتى 350 ج.م</option>
                <option value="500">أكثر من 350 ج.م</option>
              </select>
            </div>
          </div>

          <!-- Search Button -->
          <div class="pt-1 sm:pt-0">
            <button type="submit" class="w-full py-4 bg-indigo-600 hover:bg-indigo-700 active:scale-[0.98] text-white font-extrabold text-sm rounded-2xl shadow-lg shadow-indigo-200 transition-all flex items-center justify-center gap-2">
              <span>ابحث عن مدرس</span>
              <span class="text-base">🚀</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  `
})
export class HeroSearchComponent {
  selectedSubject = '';
  selectedGrade = '';
  selectedBudget = '';

  constructor(private router: Router) {}

  onSearch() {
    const queryParams: Record<string, string> = {};
    
    if (this.selectedSubject) {
      queryParams['subject'] = this.selectedSubject;
    }
    if (this.selectedGrade) {
      queryParams['grade'] = this.selectedGrade;
    }
    if (this.selectedBudget) {
      queryParams['maxPrice'] = this.selectedBudget;
    }

    this.router.navigate(['/teachers'], { queryParams });
  }
}


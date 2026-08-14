import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-brand-partners',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="bg-white py-8 border-b border-slate-100 font-cairo">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <p class="text-center text-xs font-black text-slate-400 uppercase tracking-widest mb-6">شركاء النجاح والحلول التقنية المعتمدة</p>
        <div class="flex flex-wrap items-center justify-center gap-8 md:gap-16 opacity-60 grayscale hover:grayscale-0 transition-all duration-300">
          <span class="text-lg md:text-xl font-black tracking-tight text-slate-700">Google</span>
          <span class="text-lg md:text-xl font-black tracking-tight text-slate-700">Trello</span>
          <span class="text-lg md:text-xl font-black tracking-tight text-slate-700">monday.com</span>
          <span class="text-lg md:text-xl font-black tracking-tight text-slate-700">Notion</span>
          <span class="text-lg md:text-xl font-black tracking-tight text-slate-700">Slack</span>
        </div>
      </div>
    </div>
  `
})
export class BrandPartnersComponent {}

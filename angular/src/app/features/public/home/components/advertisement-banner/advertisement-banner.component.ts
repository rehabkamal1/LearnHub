import { Component, Input, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Advertisement } from '../../models/home.models';

@Component({
  selector: 'app-advertisement-banner',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [CommonModule, RouterLink],
  template: `
    <div *ngIf="ad && ad.status !== 'inactive'" class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 my-10">
      <div class="relative bg-gradient-to-r from-indigo-900 via-indigo-700 to-indigo-800 text-white rounded-3xl p-6 sm:p-10 shadow-2xl overflow-hidden flex flex-col sm:flex-row items-center justify-between gap-6 border border-indigo-500/30">
        
        <!-- Ambient Glow Sparkles -->
        <div class="absolute -top-12 -right-12 w-56 h-56 bg-amber-400/20 blur-3xl rounded-full pointer-events-none"></div>
        <div class="absolute -bottom-12 -left-12 w-56 h-56 bg-blue-400/20 blur-3xl rounded-full pointer-events-none"></div>

        <div class="space-y-2 text-center sm:text-right relative z-10">
          <div *ngIf="ad.badge" class="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-amber-400/20 text-amber-300 text-xs font-black border border-amber-400/30 backdrop-blur-md">
            <span>{{ ad.badge }}</span>
          </div>
          <h3 class="text-xl sm:text-3xl font-black font-cairo text-white tracking-tight">{{ ad.title }}</h3>
          <p class="text-xs sm:text-sm font-medium text-slate-200 max-w-xl leading-relaxed">{{ ad.description }}</p>
        </div>

        <div class="relative z-10 shrink-0 flex flex-col sm:flex-row items-center gap-3 w-full sm:w-auto">
          <div *ngIf="ad.discountCode" class="px-4 py-2 bg-white/10 border border-white/20 rounded-2xl text-xs font-mono font-black tracking-widest text-amber-300 shadow-inner">
            {{ ad.discountCode }}
          </div>
          <a [routerLink]="ad.targetLink" class="w-full sm:w-auto px-7 py-4 bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-xs sm:text-sm rounded-2xl shadow-xl shadow-amber-400/20 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2">
            <span>{{ ad.buttonText || 'احجز الآن واستفد من الخصم' }}</span>
            <span class="text-base">🎁</span>
          </a>
        </div>

      </div>
    </div>
  `
})
export class AdvertisementBannerComponent {
  @Input() ad: Advertisement | null = null;
}


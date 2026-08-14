import { Component, Output, EventEmitter, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-splash-screen',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div
      *ngIf="isVisible()"
      [class.opacity-0]="isFadingOut()"
      class="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-slate-950 text-white transition-opacity duration-300 pointer-events-none select-none overflow-hidden"
    >
      <div class="relative z-10 max-w-sm w-full mx-4 p-6 text-center space-y-4 animate-pulse">
        <div class="bg-white p-4 rounded-2xl shadow-xl inline-block">
          <img src="/logo3.png" alt="Easy Learn" class="h-12 w-auto mx-auto object-contain">
        </div>
        <div class="flex items-center justify-center mt-2">
          <img src="/projectname.png" alt="Easy Learn" class="h-8 w-auto object-contain brightness-0 invert" style="filter: brightness(0) invert(1);">
        </div>
      </div>
    </div>
  `
})
export class SplashScreenComponent implements OnInit {
  @Output() completed = new EventEmitter<void>();

  isVisible = signal<boolean>(true);
  isFadingOut = signal<boolean>(false);

  ngOnInit() {
    // Ultra fast 400ms entry transition for super fast loading experience!
    setTimeout(() => {
      this.isFadingOut.set(true);
      setTimeout(() => {
        this.isVisible.set(false);
        this.completed.emit();
      }, 300);
    }, 300);
  }
}

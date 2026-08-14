import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-star-rating',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex items-center gap-1">
      <ng-container *ngFor="let star of [1, 2, 3, 4, 5]">
        <button
          type="button"
          [disabled]="readonly"
          (click)="setRating(star)"
          class="focus:outline-none transition-transform hover:scale-110 disabled:hover:scale-100"
          [class.cursor-pointer]="!readonly"
          [class.cursor-default]="readonly"
        >
          <svg
            class="w-5 h-5 transition-colors"
            [class.text-amber-400]="star <= rating"
            [class.fill-amber-400]="star <= rating"
            [class.text-slate-300]="star > rating"
            [class.fill-none]="star > rating"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          </svg>
        </button>
      </ng-container>
      <span *ngIf="showValue" class="mr-1 text-sm font-bold text-slate-700">
        {{ rating.toFixed(1) }}
      </span>
    </div>
  `
})
export class StarRatingComponent {
  @Input() rating: number = 5;
  @Input() readonly: boolean = true;
  @Input() showValue: boolean = false;
  @Output() ratingChange = new EventEmitter<number>();

  setRating(val: number) {
    if (!this.readonly) {
      this.rating = val;
      this.ratingChange.emit(this.rating);
    }
  }
}

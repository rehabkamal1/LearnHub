import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span
      class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide border shadow-sm"
      [ngClass]="getBadgeClass()"
    >
      <span class="w-1.5 h-1.5 rounded-full ml-1.5" [ngClass]="getDotClass()"></span>
      {{ label || status }}
    </span>
  `
})
export class StatusBadgeComponent {
  @Input() status: string = 'active';
  @Input() label: string = '';

  getBadgeClass(): string {
    switch (this.status) {
      case 'active':
      case 'upcoming':
      case 'accepted':
      case 'confirmed':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'completed':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
      case 'pending':
      case 'in_progress':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'closed':
      case 'cancelled':
      case 'rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  }

  getDotClass(): string {
    switch (this.status) {
      case 'active':
      case 'upcoming':
      case 'accepted':
      case 'confirmed':
        return 'bg-emerald-500 animate-pulse';
      case 'completed':
        return 'bg-indigo-500';
      case 'pending':
      case 'in_progress':
        return 'bg-amber-500';
      case 'closed':
      case 'cancelled':
      case 'rejected':
        return 'bg-rose-500';
      default:
        return 'bg-slate-500';
    }
  }
}

import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BookingService } from '../../../core/services/booking.service';
import { AuthService } from '../../../core/services/auth.service';
import { TutoringSession } from '../../../core/models/session.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-checkout-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div *ngIf="isOpen" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs font-cairo" dir="rtl">
      
      <div class="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-scale-up">
        
        <!-- Header -->
        <div class="flex items-center justify-between border-b border-slate-100 pb-4">
          <div class="flex items-center gap-2.5">
            <div class="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-black text-lg">
              💳
            </div>
            <div>
              <h3 class="text-base font-black text-slate-900 leading-tight">تأكيد سداد الحصة التعليمية</h3>
              <p class="text-[11px] text-slate-400 font-bold">بوابة السداد الآمن لـ LearnHub</p>
            </div>
          </div>

          <button (click)="closeModal()" class="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200 flex items-center justify-center text-xs">
            ✕
          </button>
        </div>

        <!-- Session Details Card -->
        <div *ngIf="session" class="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-2 text-xs">
          <div class="flex items-center justify-between">
            <span class="font-bold text-slate-500">المادة الدراسية:</span>
            <span class="font-black text-slate-800">{{ session.subject }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="font-bold text-slate-500">المعلم:</span>
            <span class="font-bold text-indigo-700">{{ session.teacherName }}</span>
          </div>
          <div class="flex items-center justify-between">
            <span class="font-bold text-slate-500">حالة الحجز الحالية:</span>
            <span class="px-2 py-0.5 bg-amber-100 text-amber-800 text-[10px] font-black rounded-md border border-amber-200">
              في انتظار السداد ⏳
            </span>
          </div>
        </div>

        <!-- Financial Breakdown -->
        <div class="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-4 space-y-2 text-xs">
          <h4 class="font-black text-indigo-950 text-xs mb-2">تفاصيل الفاتورة والمستحقات:</h4>

          <div class="flex items-center justify-between text-slate-600 font-bold">
            <span>سعر الحصة الإجمالي:</span>
            <span>{{ sessionPrice }} ج.م</span>
          </div>

          <div class="flex items-center justify-between text-slate-500 font-bold">
            <span>رسوم خدمة المنصة المعتمدة (15%):</span>
            <span class="text-emerald-700">مشمولة في السعر ⚡</span>
          </div>

          <div class="h-px bg-indigo-100 my-2"></div>

          <div class="flex items-center justify-between text-slate-900 font-black text-sm">
            <span>إجمالي المبلغ المطلوب سداده:</span>
            <span class="text-indigo-600 font-black">{{ sessionPrice }} ج.م</span>
          </div>
        </div>

        <!-- Payment Methods Selection -->
        <div class="space-y-2">
          <label class="block text-xs font-black text-slate-700">اختر طريقة السداد المفضلة:</label>
          
          <div class="grid grid-cols-2 gap-3">
            <button 
              type="button"
              (click)="selectedMethod = 'card'"
              [class]="selectedMethod === 'card' ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 shadow-xs' : 'border-slate-200 text-slate-600 hover:bg-slate-50'"
              class="p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 cursor-pointer"
            >
              <span class="text-lg">💳</span>
              <span class="text-[11px] font-black">بطاقة بنكية / فيزا</span>
            </button>

            <button 
              type="button"
              (click)="selectedMethod = 'wallet'"
              [class]="selectedMethod === 'wallet' ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 shadow-xs' : 'border-slate-200 text-slate-600 hover:bg-slate-50'"
              class="p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1 cursor-pointer"
            >
              <span class="text-lg">📱</span>
              <span class="text-[11px] font-black">محفظة إلكترونية</span>
            </button>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-3 pt-2">
          <button 
            [disabled]="isProcessing"
            (click)="submitPayment()"
            class="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl text-xs font-black transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
          >
            <span *ngIf="isProcessing" class="animate-spin">⏳</span>
            <span>{{ isProcessing ? 'جاري السداد...' : 'إتمام السداد وتأكيد الحجز (CONFIRM)' }}</span>
          </button>
        </div>

      </div>

    </div>
  `
})
export class CheckoutModalComponent {
  bookingService = inject(BookingService);
  authService = inject(AuthService);

  @Input() isOpen = false;
  @Input() session: TutoringSession | null = null;
  @Output() close = new EventEmitter<void>();
  @Output() paymentSuccess = new EventEmitter<any>();

  selectedMethod: 'card' | 'wallet' = 'card';
  isProcessing = false;

  get sessionPrice(): number {
    return this.session ? this.session.price : 0;
  }

  closeModal() {
    this.close.emit();
  }

  submitPayment() {
    const user = this.authService.currentUser();
    if (!user || !this.session) {
      Swal.fire('تنبيه', 'يرجى تسجيل الدخول أولاً للسداد', 'warning');
      return;
    }

    this.isProcessing = true;
    this.bookingService.processPayment(this.session.id, user.id, this.selectedMethod).subscribe({
      next: (res) => {
        this.isProcessing = false;
        Swal.fire({
          icon: 'success',
          title: 'تم السداد بنجاح! 🎉',
          text: 'تم تأكيد حجزك وتحويل حالة الجلسة إلى CONFIRMED.',
          confirmButtonColor: '#4f46e5'
        });
        this.paymentSuccess.emit(res);
        this.closeModal();
      },
      error: (err) => {
        this.isProcessing = false;
        Swal.fire('خطأ في السداد', err.error?.message || 'فشلت عملية السداد، يرجى المحاولة لاحقاً', 'error');
      }
    });
  }
}

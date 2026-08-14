import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TeacherService } from '../../../core/services/teacher.service';
import { ReviewService } from '../../../core/services/review.service';
import { SessionService } from '../../../core/services/session.service';
import { AuthService } from '../../../core/services/auth.service';
import { FavoriteService } from '../../../core/services/favorite.service';
import { TeacherProfile } from '../../../core/models/teacher.model';
import { Review } from '../../../core/models/review.model';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-teacher-detail',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule, StarRatingComponent],
  template: `
    <div *ngIf="teacher; else notFoundTpl" class="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 font-cairo" dir="rtl">
      
      <!-- ================= FACEBOOK STYLE COVER & CLEAN PROFILE HEADER ================= -->
      <div class="bg-white rounded-3xl border border-slate-200/90 shadow-sm overflow-hidden relative">
        
        <!-- Cover Photo Banner -->
        <div class="h-44 sm:h-56 bg-gradient-to-r from-slate-900 via-indigo-950 to-purple-950 relative">
          <div class="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-400/20 via-transparent to-black/40"></div>
          <div class="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white text-xs font-bold px-3 py-1 rounded-full border border-white/30 flex items-center gap-1.5">
            <span>LearnHub Verified Profile</span>
            <span class="text-indigo-400">✓</span>
          </div>
        </div>

        <!-- Profile Header Content (No Overlap) -->
        <div class="px-6 sm:px-8 pb-6 relative pt-3">
          
          <!-- Top Row: Avatar on Right, Buttons on Left -->
          <div class="flex flex-col md:flex-row items-center md:items-start justify-between gap-6">
            
            <!-- Avatar & Main Info -->
            <div class="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-right -mt-16 sm:-mt-20 z-10">
              
              <!-- Avatar -->
              <div class="relative flex-shrink-0">
                <img [src]="teacher.avatar" [alt]="teacher.name" 
                     class="w-28 h-28 sm:w-36 sm:h-36 rounded-full object-cover border-4 border-white shadow-xl bg-white">
                <span *ngIf="teacher.isVerified" class="absolute bottom-1 left-1 bg-indigo-600 text-white w-7 h-7 rounded-full flex items-center justify-center border-2 border-white text-xs font-black" title="معلم موثق">
                  ✓
                </span>
              </div>

              <!-- Name & Headline Text -->
              <div class="sm:pt-20 space-y-1.5">
                <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 class="text-xl sm:text-2xl font-black text-slate-900">{{ teacher.name }}</h1>
                  <span class="bg-indigo-100 text-indigo-800 text-[11px] font-black px-2.5 py-0.5 rounded-full border border-indigo-200">
                    معلم معتمد
                  </span>
                </div>

                <p class="text-xs text-slate-600 font-bold">
                  تخصص {{ teacher.subjects.join(' • ') }} • خبرة {{ teacher.experienceYears || 5 }} سنوات
                </p>

                <div class="flex items-center justify-center sm:justify-start gap-2 pt-0.5">
                  <app-star-rating [rating]="teacher.rating" [readonly]="true" [showValue]="true"></app-star-rating>
                  <span class="text-xs text-slate-400 font-medium">({{ teacher.totalReviews }} تقييم موثق)</span>
                </div>
              </div>

            </div>

            <!-- Action Buttons Bar (Direct Message, Favorite, Book) -->
            <div class="flex flex-wrap items-center justify-center gap-2.5 w-full md:w-auto md:pt-4">
              
              <!-- Direct Message Button 💬 -->
              <button (click)="sendMessage()" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-md transition-all flex items-center gap-1.5">
                <span>💬</span>
                <span>إرسال رسالة</span>
              </button>

              <!-- Favorite Button ❤️ -->
              <button (click)="toggleFavorite()" 
                      [class]="isFav ? 'bg-rose-50 text-rose-600 border-rose-200' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 border-slate-200'"
                      class="px-4 py-2 border text-xs font-black rounded-xl transition-all flex items-center gap-1.5">
                <span>{{ isFav ? '❤️' : '🤍' }}</span>
                <span>{{ isFav ? 'في المفضلة' : 'إضافة للمفضلة' }}</span>
              </button>

              <!-- Book Session Button 📅 -->
              <button (click)="openBookingModal()" class="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-md transition-all flex items-center gap-1.5">
                <span>📅</span>
                <span>احجز حصة ({{ teacher.hourlyRate }} ج.م)</span>
              </button>

            </div>

          </div>

          <!-- Tabs Bar (Facebook Style) -->
          <div class="flex items-center gap-2 border-t border-slate-100 pt-4 mt-6 overflow-x-auto">
            <button 
              (click)="activeTab = 'about'" 
              [class]="activeTab === 'about' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'"
              class="px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 flex-shrink-0">
              <span>👤</span> حول المعلم والشهادات
            </button>

            <button 
              (click)="activeTab = 'proposals'" 
              [class]="activeTab === 'proposals' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'"
              class="px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 flex-shrink-0">
              <span>📝</span> العروض والأنشطة السابقة
            </button>

            <button 
              (click)="activeTab = 'reviews'" 
              [class]="activeTab === 'reviews' ? 'bg-slate-900 text-white shadow-xs' : 'text-slate-600 hover:bg-slate-100'"
              class="px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1.5 flex-shrink-0">
              <span>⭐</span> آراء وتقييمات الطلاب ({{ reviews.length }})
            </button>
          </div>

        </div>

      </div>

      <!-- ================= TAB CONTENTS ================= -->
      
      <!-- TAB 1: ABOUT & CERTIFICATES -->
      <div *ngIf="activeTab === 'about'" class="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        <div class="lg:col-span-2 space-y-6">
          <!-- Bio Box -->
          <div class="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-3">
            <h3 class="text-sm font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <span>📝</span> السيرة الذاتية ورؤية التدريس
            </h3>
            <p class="text-xs text-slate-700 leading-relaxed font-medium">{{ teacher.bio }}</p>
          </div>

          <!-- Qualifications -->
          <div class="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <h3 class="text-sm font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <span>🎓</span> المؤهلات الأكاديمية والشهادات
            </h3>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div class="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span class="text-slate-400 font-bold block mb-1">المؤهل الأكاديمي</span>
                <span class="text-slate-900 font-black">{{ teacher.education }}</span>
              </div>
              <div class="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span class="text-slate-400 font-bold block mb-1">خبرة التدريس</span>
                <span class="text-indigo-700 font-black">{{ teacher.experienceYears || 5 }} سنوات من العطاء</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Sidebar Specs Box -->
        <div class="space-y-4">
          <div class="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
            <h3 class="text-sm font-black text-slate-900 border-b border-slate-100 pb-3">تفاصيل الجلسات</h3>
            <div class="space-y-3 text-xs">
              <div class="flex justify-between pb-2 border-b border-slate-100">
                <span class="text-slate-500 font-bold">سعر الحصة:</span>
                <span class="font-black text-indigo-700 text-sm">{{ teacher.hourlyRate }} ج.م</span>
              </div>
              <div class="flex justify-between pb-2 border-b border-slate-100">
                <span class="text-slate-500 font-bold">نوع التدريس:</span>
                <span class="font-bold text-slate-900">فردي ومجموعات</span>
              </div>
              <div class="flex justify-between pb-2 border-b border-slate-100">
                <span class="text-slate-500 font-bold">مدة الحصة:</span>
                <span class="font-bold text-indigo-700">{{ teacher.sessionDurationMinutes }} دقيقة</span>
              </div>
              <div class="flex justify-between">
                <span class="text-slate-500 font-bold">المكان / النطاق:</span>
                <span class="font-bold text-slate-900">{{ teacher.location }}</span>
              </div>
            </div>
          </div>
        </div>

      </div>

      <!-- TAB 2: PROPOSALS & PAST ACTIVITY -->
      <div *ngIf="activeTab === 'proposals'" class="space-y-4 max-w-3xl mx-auto">
        <div class="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-4">
          <div class="flex items-center gap-3 border-b border-slate-100 pb-3">
            <img [src]="teacher.avatar" [alt]="teacher.name" class="w-10 h-10 rounded-full object-cover">
            <div>
              <h4 class="text-xs font-black text-slate-900">{{ teacher.name }}</h4>
              <span class="text-[10px] text-slate-400 font-bold">سجل العروض والنشاط المقدم مؤخراً</span>
            </div>
          </div>
          <div class="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
            <div class="flex items-center justify-between text-xs font-black text-indigo-800">
              <span>عرض حصة رياضيات - الصف الأول الثانوي</span>
              <span class="bg-indigo-100 px-2.5 py-0.5 rounded-full text-[10px]">مقبول ✓</span>
            </div>
            <p class="text-xs text-slate-600 leading-relaxed font-medium">
              "تم تقديم عرض مخصص يشمل المتابعة الأسبوعية وحل الاختبارات الدورية مع الطالب."
            </p>
            <span class="text-[10px] text-slate-400 font-bold block pt-1">منذ يومين</span>
          </div>
        </div>
      </div>

      <!-- TAB 3: REVIEWS -->
      <div *ngIf="activeTab === 'reviews'" class="space-y-4 max-w-3xl mx-auto">
        <div class="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-sm space-y-6">
          <h3 class="text-sm font-black text-slate-900 border-b border-slate-100 pb-3">تقييمات الطلاب الحقيقية</h3>
          
          <div *ngIf="reviews.length > 0; else noReviewsTpl" class="space-y-4">
            <div *ngFor="let rev of reviews" class="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-3">
                  <img [src]="rev.studentAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100'" [alt]="rev.studentName" class="w-9 h-9 rounded-full object-cover border border-slate-200">
                  <div>
                    <h5 class="text-xs font-bold text-slate-900">{{ rev.studentName }}</h5>
                    <span class="text-[10px] text-slate-400 block">{{ rev.createdAt }}</span>
                  </div>
                </div>
                <app-star-rating [rating]="rev.rating" [readonly]="true"></app-star-rating>
              </div>
              <p class="text-xs text-slate-700 leading-relaxed font-medium pr-12">{{ rev.comment }}</p>
            </div>
          </div>

          <ng-template #noReviewsTpl>
            <p class="text-xs text-slate-500 text-center py-6 font-bold">لا توجد تقييمات سابقة بعد لمادة هذا المعلم.</p>
          </ng-template>
        </div>
      </div>

      <!-- BOOKING MODAL (Dynamic Available Slots Picker) -->
      <div *ngIf="showBookingModal" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm dir-rtl" dir="rtl">
        <div class="bg-white rounded-3xl p-6 sm:p-7 max-w-md w-full shadow-2xl space-y-5 animate-scale-up border border-slate-100 max-h-[90vh] overflow-y-auto">
          
          <!-- Modal Header -->
          <div class="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 class="text-base font-black text-slate-900">حجز حصة تعليمية مباشرة 📅</h3>
              <p class="text-[11px] text-slate-500">اختر المادة والموعد المفضل المتاح لدى المعلم {{ teacher.name }}</p>
            </div>
            <button (click)="showBookingModal = false" class="text-slate-400 hover:text-slate-600 text-lg font-bold">✕</button>
          </div>

          <div class="space-y-4 text-xs">

            <!-- 1. Subject Selector -->
            <div>
              <label class="font-black text-slate-800 block mb-1.5 flex items-center gap-1.5">
                <span>📚</span> <span>اختر المادة الدراسية:</span>
              </label>
              <div class="grid grid-cols-2 gap-2">
                <button 
                  *ngFor="let s of teacher.subjects" 
                  (click)="bookingSubject = s"
                  [class.bg-indigo-600]="bookingSubject === s"
                  [class.text-white]="bookingSubject === s"
                  [class.border-indigo-600]="bookingSubject === s"
                  [class.bg-slate-50]="bookingSubject !== s"
                  [class.text-slate-700]="bookingSubject !== s"
                  class="p-2 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer"
                >
                  {{ s }}
                </button>
              </div>
            </div>

            <!-- 2. Date Slot Selector -->
            <div>
              <label class="font-black text-slate-800 block mb-1.5 flex items-center justify-between">
                <span class="flex items-center gap-1.5"><span>🗓️</span> <span>اختر اليوم والتاريخ المتاح:</span></span>
                <span class="text-[10px] text-indigo-600 font-bold">الأيام القادمة</span>
              </label>
              
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2">
                <button 
                  *ngFor="let d of upcomingDates" 
                  (click)="selectedDateObj = d"
                  [class.bg-indigo-600]="selectedDateObj?.dateStr === d.dateStr"
                  [class.text-white]="selectedDateObj?.dateStr === d.dateStr"
                  [class.border-indigo-600]="selectedDateObj?.dateStr === d.dateStr"
                  [class.bg-slate-50]="selectedDateObj?.dateStr !== d.dateStr"
                  [class.text-slate-700]="selectedDateObj?.dateStr !== d.dateStr"
                  class="p-2 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer flex flex-col items-center justify-center gap-0.5"
                >
                  <span class="font-black">{{ d.dayName }}</span>
                  <span class="text-[10px] opacity-80">{{ d.formattedDate }}</span>
                </button>
              </div>
            </div>

            <!-- 3. Time Slot Selector -->
            <div>
              <label class="font-black text-slate-800 block mb-1.5 flex items-center justify-between">
                <span class="flex items-center gap-1.5"><span>⏰</span> <span>اختر ساعة الحصة المناسبة:</span></span>
                <span class="text-[10px] text-emerald-600 font-bold">مواعيد شاغرة</span>
              </label>

              <div class="grid grid-cols-3 gap-2">
                <button 
                  *ngFor="let t of availableTimeSlots" 
                  (click)="selectedTimeSlot = t"
                  [class.bg-indigo-600]="selectedTimeSlot === t"
                  [class.text-white]="selectedTimeSlot === t"
                  [class.border-indigo-600]="selectedTimeSlot === t"
                  [class.bg-slate-50]="selectedTimeSlot !== t"
                  [class.text-slate-700]="selectedTimeSlot !== t"
                  class="p-2 rounded-xl border text-xs font-bold transition-all text-center cursor-pointer"
                >
                  {{ t }}
                </button>
              </div>
            </div>

            <!-- Selected Schedule Summary Card -->
            <div class="bg-gradient-to-r from-indigo-50 to-purple-50 p-3.5 rounded-2xl border border-indigo-100 space-y-1.5">
              <div class="flex justify-between items-center text-xs">
                <span class="text-slate-600 font-bold">الموعد المحدد للحصة:</span>
                <span class="font-black text-indigo-900 text-xs truncate max-w-[200px]">{{ getFormattedSelectedSchedule() }}</span>
              </div>
              <div class="flex justify-between items-center text-xs border-t border-indigo-100/80 pt-1.5">
                <span class="text-slate-600 font-bold">سعر الحصة التقديري:</span>
                <span class="font-black text-indigo-700 text-sm">{{ teacher.hourlyRate }} ج.م</span>
              </div>
            </div>

          </div>

          <!-- Actions -->
          <div class="flex items-center gap-3 pt-1">
            <button (click)="confirmBooking()" class="flex-1 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer">
              تأكيد حجز الحصة الآن ⚡
            </button>
            <button (click)="showBookingModal = false" class="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl cursor-pointer">
              إلغاء
            </button>
          </div>

        </div>
      </div>

    </div>

    <ng-template #notFoundTpl>
      <div class="max-w-md mx-auto my-16 text-center space-y-4 font-cairo">
        <h3 class="text-xl font-bold text-slate-800">لم يتم العثور على المعلم المطلوب</h3>
        <a routerLink="/teachers" class="inline-block px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold">العودة لدليل المدرسين</a>
      </div>
    </ng-template>
  `
})
export class TeacherDetailComponent implements OnInit {
  route = inject(ActivatedRoute);
  router = inject(Router);
  teacherService = inject(TeacherService);
  reviewService = inject(ReviewService);
  sessionService = inject(SessionService);
  authService = inject(AuthService);
  favoriteService = inject(FavoriteService);

  teacher: TeacherProfile | undefined;
  activeTab: 'about' | 'proposals' | 'reviews' = 'about';

  get isFav(): boolean {
    return this.teacher ? this.favoriteService.isFavorite(this.teacher.id) : false;
  }

  get reviews(): Review[] {
    return this.teacher ? this.reviewService.getTeacherReviews(this.teacher.id) : [];
  }

  showBookingModal: boolean = false;
  bookingSubject: string = '';

  upcomingDates: { dateStr: string; dayName: string; formattedDate: string; fullDate: Date }[] = [];
  selectedDateObj: { dateStr: string; dayName: string; formattedDate: string; fullDate: Date } | null = null;
  availableTimeSlots: string[] = ['10:00 صباحاً', '12:00 ظهراً', '04:00 مساءً', '06:00 مساءً', '08:00 مساءً', '10:00 مساءً'];
  selectedTimeSlot: string = '06:00 مساءً';

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    const user = this.authService.currentUser();
    const currentUrl = this.router.url;

    // Check if user is logged in and URL is top-level public (/teachers/:id) -> Redirect to dashboard route to keep Sidebar!
    if (user && id && !currentUrl.startsWith('/student') && !currentUrl.startsWith('/teacher') && !currentUrl.startsWith('/parent') && !currentUrl.startsWith('/admin')) {
      const role = (user.role || 'student').toLowerCase();
      this.router.navigate([`/${role}/teachers/${id}`]);
      return;
    }

    if (id) {
      this.teacherService.getTeacherById(id).subscribe(teacher => {
        this.teacher = teacher;
        if (this.teacher) {
          this.bookingSubject = this.teacher.subjects[0] || 'الرياضيات';
          this.generateUpcomingDates();
          this.generateTimeSlots();
        }
      });
    }
  }

  generateUpcomingDates() {
    const daysMap: Record<number, string> = {
      0: 'الأحد',
      1: 'الإثنين',
      2: 'الثلاثاء',
      3: 'الأربعاء',
      4: 'الخميس',
      5: 'الجمعة',
      6: 'السبت'
    };
    const months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    
    const list = [];
    const today = new Date();

    // Teacher's specified available days (e.g. ['الجمعة', 'السبت', 'الإثنين'])
    const allowedDays: string[] = (this.teacher?.availableDays && this.teacher.availableDays.length > 0)
      ? this.teacher.availableDays
      : ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];

    for (let i = 1; i <= 14; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);

      const dayNameStr = daysMap[d.getDay()];

      // Check if day is in teacher's schedule
      const isMatch = allowedDays.some(ad => 
        ad.trim().toLowerCase() === dayNameStr.trim().toLowerCase() || 
        ad.includes(dayNameStr) || 
        dayNameStr.includes(ad)
      );

      if (isMatch) {
        const dateNum = d.getDate();
        const monthName = months[d.getMonth()];
        const formattedDate = `${dateNum} ${monthName}`;
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        const dateStr = `${yyyy}-${mm}-${dd}`;

        list.push({
          dateStr,
          dayName: i === 1 ? 'غداً (' + dayNameStr + ')' : dayNameStr,
          formattedDate,
          fullDate: d
        });

        if (list.length >= 6) break;
      }
    }

    if (list.length === 0) {
      const d = new Date(today);
      d.setDate(today.getDate() + 1);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      list.push({
        dateStr: `${yyyy}-${mm}-${dd}`,
        dayName: 'غداً (' + daysMap[d.getDay()] + ')',
        formattedDate: `${d.getDate()} ${months[d.getMonth()]}`,
        fullDate: d
      });
    }

    this.upcomingDates = list;
    this.selectedDateObj = list[0] || null;
  }

  generateTimeSlots() {
    if (!this.teacher) {
      this.availableTimeSlots = ['04:00 مساءً', '06:00 مساءً', '08:00 مساءً'];
      this.selectedTimeSlot = '06:00 مساءً';
      return;
    }

    const fromRaw = this.teacher.availableTimeFrom || '16:00';
    const toRaw = this.teacher.availableTimeTo || '22:00';

    const parseHour = (str: string) => {
      const p = str.split(':');
      return parseInt(p[0], 10) || 16;
    };

    let start = parseHour(fromRaw);
    let end = parseHour(toRaw);

    if (end <= start) end = start + 6;

    const slots: string[] = [];
    for (let h = start; h < end; h += 2) {
      const isPm = h >= 12;
      const displayH = h % 12 === 0 ? 12 : h % 12;
      const period = isPm ? 'مساءً' : 'صباحاً';
      const formattedSlot = `${displayH < 10 ? '0' + displayH : displayH}:00 ${period}`;
      slots.push(formattedSlot);
    }

    this.availableTimeSlots = slots.length > 0 ? slots : ['04:00 مساءً', '06:00 مساءً', '08:00 مساءً'];
    this.selectedTimeSlot = this.availableTimeSlots[0];
  }

  getFormattedSelectedSchedule(): string {
    if (!this.selectedDateObj) return 'السبت القادم - 06:00 مساءً';
    return `${this.selectedDateObj.dayName} (${this.selectedDateObj.formattedDate}) - ${this.selectedTimeSlot}`;
  }

  sendMessage() {
    if (!this.teacher) return;
    const role = (this.authService.currentUser()?.role || 'student').toLowerCase();
    this.router.navigate([`/${role}/messages`], { queryParams: { partnerId: this.teacher.id } });
  }

  toggleFavorite() {
    if (!this.teacher) return;
    this.favoriteService.toggleFavorite(this.teacher.id);
  }

  openBookingModal() {
    if (this.teacher?.id) {
      this.teacherService.getTeacherById(this.teacher.id, true).subscribe(updatedTeacher => {
        if (updatedTeacher) {
          this.teacher = updatedTeacher;
        }
        this.generateUpcomingDates();
        this.generateTimeSlots();
        this.showBookingModal = true;
      });
    } else {
      this.generateUpcomingDates();
      this.generateTimeSlots();
      this.showBookingModal = true;
    }
  }

  confirmBooking() {
    if (!this.teacher) return;
    const user = this.authService.currentUser();
    const fullScheduleStr = this.getFormattedSelectedSchedule();
    
    // Construct precise date-time parameter e.g. "2026-08-15 04:00 مساءً"
    const preciseScheduledAt = this.selectedDateObj 
      ? `${this.selectedDateObj.dateStr} ${this.selectedTimeSlot}`
      : fullScheduleStr;

    this.sessionService.bookSession({
      studentId: user?.id || 'usr_student_1',
      studentName: user?.name || 'طالب جديد',
      teacherId: this.teacher.id,
      teacherName: this.teacher.name,
      teacherAvatar: this.teacher.avatar,
      subject: this.bookingSubject,
      scheduledAt: preciseScheduledAt,
      durationMinutes: this.teacher.sessionDurationMinutes,
      price: this.teacher.hourlyRate
    }).subscribe({
      next: (res: any) => {
        if (res && res.success === false) {
          Swal.fire({
            icon: 'warning',
            title: 'تنبيه المواعيد',
            text: res.message || 'الموعد المحدد غير متوفر.',
            confirmButtonColor: '#4c007e'
          });
          return;
        }

        this.showBookingModal = false;

        Swal.fire({
          icon: 'success',
          title: 'تم حجز الحصة بنجاح! 🎉',
          text: `تم تحديد موعد الحصة: ${fullScheduleStr}. يمكنك متابعة الجلسة وسداد الرسومات من صفحة حصصي.`,
          confirmButtonText: 'الانتقال لصفحة حصصي',
          confirmButtonColor: '#4c007e'
        }).then(() => {
          const role = (this.authService.currentUser()?.role || 'student').toLowerCase();
          this.router.navigate([`/${role}/sessions`]);
        });
      },
      error: (err: any) => {
        const errorMsg = err?.error?.message || 'عذراً، يتعارض هذا الموعد مع حجز آخر بنفس التوقيت.';
        Swal.fire({
          icon: 'warning',
          title: 'تنبيه المواعيد ⚠️',
          text: errorMsg,
          confirmButtonColor: '#4c007e'
        });
      }
    });
  }
}


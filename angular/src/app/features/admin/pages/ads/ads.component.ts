import { Component, inject, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { AdvertisementService } from '../../../../core/services/advertisement.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-admin-ads',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  template: `
    <div class="space-y-6 font-cairo text-right" dir="rtl">
      
      <!-- PAGE SUB-NAVIGATION BAR -->
      <div class="bg-white rounded-2xl p-2 border border-slate-200/80 shadow-sm flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <a routerLink="/admin/dashboard" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📊 الإحصائيات العامة</span>
        </a>
        <a routerLink="/admin/users" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>👥 المستخدمون</span>
        </a>
        <a routerLink="/admin/teachers" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>🛡️ المعلمون والتوثيق</span>
        </a>
        <a routerLink="/admin/sessions" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📅 الحصص والجلسات</span>
        </a>
        <a routerLink="/admin/posts" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📝 الطلبات والمنشورات</span>
        </a>
        <a routerLink="/admin/ads" routerLinkActive="bg-purple-950 text-white shadow-sm" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📢 الإعلانات</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">{{ allAds().length }}</span>
        </a>
      </div>

      <!-- PROMOTIONAL ADS PANEL -->
      <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 class="text-xl font-black text-slate-900">إدارة الإعلانات الترويجية والبانرات (صفحة مستقلة)</h1>
            <p class="text-xs text-slate-500 mt-1">إنشاء بانرات ترويجية وتفعيلها للظهور في الصفحة الرئيسية للمستخدمين.</p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <select [ngModel]="adStatusFilter()" (ngModelChange)="adStatusFilter.set($event); adsPage.set(1)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-purple-500">
              <option value="all">جميع الإعلانات</option>
              <option value="active">النشطة فقط ✓</option>
              <option value="inactive">غير النشطة</option>
            </select>

            <input [ngModel]="searchAdQuery()" (ngModelChange)="searchAdQuery.set($event); adsPage.set(1)" placeholder="بحث بعنوان الإعلان أو الرابط..." class="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 w-56 focus:ring-2 focus:ring-purple-500">

            <button (click)="openAddAdModal()" class="px-4 py-2.5 bg-purple-950 hover:bg-purple-900 text-white rounded-xl text-xs font-black shadow-sm transition-all cursor-pointer">
              + إضافة إعلان ترويجي جديد
            </button>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          <div *ngFor="let ad of paginatedAds()" class="bg-white border border-slate-200/80 hover:border-purple-300 rounded-2xl p-5 space-y-3 flex flex-col justify-between transition-all hover:shadow-md">
            <div>
              <div class="flex items-center justify-between mb-2">
                <span class="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">{{ ad.badgeText || 'إعلان' }}</span>
                <span [class.text-emerald-600]="ad.isActive" [class.text-slate-400]="!ad.isActive" class="text-xs font-bold flex items-center gap-1.5">
                  <span *ngIf="ad.isActive" class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  {{ ad.isActive ? 'يعرض الآن' : 'معطل' }}
                </span>
              </div>
              <h4 class="text-sm font-bold text-slate-900 mb-1">{{ ad.title }}</h4>
              <p class="text-xs text-slate-500 leading-relaxed">{{ ad.description }}</p>
            </div>
            <div class="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
              <span class="text-[10px] text-slate-400 font-mono bg-slate-50 px-2 py-1 rounded-md truncate max-w-[150px]">{{ ad.targetLink }}</span>
              <button (click)="adService.toggleAd(ad.id)" 
                [class.bg-rose-50]="ad.isActive" [class.text-rose-600]="ad.isActive"
                [class.bg-emerald-50]="!ad.isActive" [class.text-emerald-700]="!ad.isActive"
                class="px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer">
                {{ ad.isActive ? 'تعطيل' : 'تفعيل' }}
              </button>
            </div>
          </div>
        </div>

        <!-- Ads Pagination Bar -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs">
          <span class="text-slate-500 font-medium">
            عرض {{ adsStartIndex() }} إلى {{ adsEndIndex() }} من إجمالي {{ filteredAdsList().length }} إعلان
          </span>
          <div class="flex items-center gap-2">
            <button [disabled]="adsPage() === 1" (click)="adsPage.set(adsPage() - 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">السابق</button>
            <span class="px-3 py-1.5 bg-purple-50 text-purple-950 rounded-lg font-black border border-purple-200">{{ adsPage() }} / {{ totalAdsPages() || 1 }}</span>
            <button [disabled]="adsPage() >= totalAdsPages()" (click)="adsPage.set(adsPage() + 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">التالي</button>
          </div>
        </div>

      </div>

    </div>
  `
})
export class AdminAdsComponent {
  adService = inject(AdvertisementService);

  searchAdQuery = signal<string>('');
  adStatusFilter = signal<string>('all');
  adsPage = signal<number>(1);
  pageSize = 10;

  allAds = computed(() => {
    const list = this.adService.getAllAds();
    return Array.isArray(list) ? list : [];
  });

  filteredAdsList = computed(() => {
    const status = this.adStatusFilter();
    const query = this.searchAdQuery().trim().toLowerCase();
    let list = this.allAds();

    if (status === 'active') {
      list = list.filter(a => a.isActive);
    } else if (status === 'inactive') {
      list = list.filter(a => !a.isActive);
    }

    if (query) {
      list = list.filter(a =>
        (a.title && a.title.toLowerCase().includes(query)) ||
        (a.description && a.description.toLowerCase().includes(query)) ||
        (a.badgeText && a.badgeText.toLowerCase().includes(query)) ||
        (a.targetLink && a.targetLink.toLowerCase().includes(query)) ||
        String(a.id).toLowerCase().includes(query)
      );
    }

    return list;
  });

  paginatedAds = computed(() => {
    const list = this.filteredAdsList();
    const start = (this.adsPage() - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  });

  totalAdsPages = computed(() => Math.ceil(this.filteredAdsList().length / this.pageSize));
  adsStartIndex = computed(() => (this.filteredAdsList().length === 0 ? 0 : (this.adsPage() - 1) * this.pageSize + 1));
  adsEndIndex = computed(() => Math.min(this.adsPage() * this.pageSize, this.filteredAdsList().length));

  openAddAdModal() {
    Swal.fire({
      title: 'إضافة إعلان جديد',
      html: `
        <input id="swal-title" class="swal2-input font-cairo" placeholder="عنوان الإعلان">
        <input id="swal-desc" class="swal2-input font-cairo" placeholder="الوصف المختصر">
        <input id="swal-badge" class="swal2-input font-cairo" placeholder="نص الشارة (مثال: خصم 20%)">
      `,
      focusConfirm: false,
      confirmButtonText: 'إضافة الإعلان',
      confirmButtonColor: '#0f172a',
      preConfirm: () => {
        const title = (document.getElementById('swal-title') as HTMLInputElement).value;
        const desc = (document.getElementById('swal-desc') as HTMLInputElement).value;
        const badge = (document.getElementById('swal-badge') as HTMLInputElement).value;
        if (!title || !desc) {
          Swal.showValidationMessage('يرجى كتابة العنوان والوصف');
        }
        return { title, description: desc, badgeText: badge };
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.adService.addAd({
          title: result.value.title,
          description: result.value.description,
          badgeText: result.value.badgeText || 'إعلان جديد',
          imageUrl: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600',
          targetLink: '/teachers',
          isActive: true
        });
        Swal.fire('تمت الإضافة!', 'تم إدراج الإعلان بنجاح في الواجهة.', 'success');
      }
    });
  }
}

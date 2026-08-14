import { Component, inject, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { PostService } from '../../../../core/services/post.service';

@Component({
  selector: 'app-admin-posts',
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
        <a routerLink="/admin/posts" routerLinkActive="bg-purple-950 text-white shadow-sm" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📝 الطلبات والمنشورات</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">{{ allPosts().length }}</span>
        </a>
        <a routerLink="/admin/ads" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📢 الإعلانات</span>
        </a>
      </div>

      <!-- POSTS MANAGEMENT PANEL -->
      <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 class="text-xl font-black text-slate-900">إدارة المنشورات وطلبات الدروس (صفحة مستقلة)</h1>
            <p class="text-xs text-slate-500 mt-1">متابعة المنشورات وطلبات الدروس المنشورة في مجتمع التعلم والعروض المقدمة عليها.</p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <select [ngModel]="postTypeFilter()" (ngModelChange)="postTypeFilter.set($event); postsPage.set(1)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-purple-500">
              <option value="all">جميع المنشورات</option>
              <option value="student_request">طلبات دروس</option>
              <option value="teacher_post">عروض معلمين</option>
            </select>

            <input [ngModel]="searchPostQuery()" (ngModelChange)="searchPostQuery.set($event); postsPage.set(1)" placeholder="بحث بعنوان المنشور، صاحب الطلب، المادة..." class="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 w-64 focus:ring-2 focus:ring-purple-500">
          </div>
        </div>

        <!-- Posts Table -->
        <div class="overflow-x-auto rounded-xl border border-slate-200/80">
          <table class="w-full text-xs text-right text-slate-700">
            <thead class="bg-slate-50 text-slate-900 font-bold border-b border-slate-200">
              <tr>
                <th class="p-3.5 whitespace-nowrap">صاحب المنشور</th>
                <th class="p-3.5 whitespace-nowrap">العنوان / المادة</th>
                <th class="p-3.5 whitespace-nowrap">الميزانية</th>
                <th class="p-3.5 whitespace-nowrap">النوع</th>
                <th class="p-3.5 whitespace-nowrap">تاريخ النشر</th>
                <th class="p-3.5 text-center whitespace-nowrap">العروض المقدمة</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngFor="let p of paginatedPosts()" class="hover:bg-slate-50/80 transition-colors">
                <td class="p-3.5">
                  <div class="flex items-center gap-2.5">
                    <img [src]="p.authorAvatar" [alt]="p.authorName" class="w-8 h-8 rounded-xl object-cover border border-slate-200" width="32" height="32" loading="lazy">
                    <span class="font-black text-slate-900">{{ p.authorName || 'طالب' }}</span>
                  </div>
                </td>
                <td class="p-3.5">
                  <span class="font-bold text-slate-900 block truncate max-w-xs">{{ p.title || p.description }}</span>
                  <span class="text-[10px] text-indigo-600 font-medium">{{ p.subjectName || p.subject || 'عام' }}</span>
                </td>
                <td class="p-3.5 font-black text-emerald-600">{{ p.budget || p.budgetPerSession || 150 }} ج.م</td>
                <td class="p-3.5">
                  <span class="px-2 py-0.5 rounded-md text-[10px] font-black bg-indigo-50 text-indigo-700 border border-indigo-100">
                    {{ p.postType === 'student_request' ? 'طلب درس' : 'عرض معلم' }}
                  </span>
                </td>
                <td class="p-3.5 text-slate-400">{{ p.createdAt || 'مؤخراً' }}</td>
                <td class="p-3.5 text-center font-bold text-slate-800">{{ p.proposalsCount || 0 }} عرض</td>
              </tr>
              <tr *ngIf="paginatedPosts().length === 0">
                <td colspan="6" class="p-8 text-center text-slate-400 font-bold">لا توجد منشورات بهذه الفلاتر.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Posts Pagination Bar -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs">
          <span class="text-slate-500 font-medium">
            عرض {{ postsStartIndex() }} إلى {{ postsEndIndex() }} من إجمالي {{ filteredPostsList().length }} منشور
          </span>
          <div class="flex items-center gap-2">
            <button [disabled]="postsPage() === 1" (click)="postsPage.set(postsPage() - 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">السابق</button>
            <span class="px-3 py-1.5 bg-purple-50 text-purple-950 rounded-lg font-black border border-purple-200">{{ postsPage() }} / {{ totalPostsPages() || 1 }}</span>
            <button [disabled]="postsPage() >= totalPostsPages()" (click)="postsPage.set(postsPage() + 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">التالي</button>
          </div>
        </div>

      </div>

    </div>
  `
})
export class AdminPostsComponent implements OnInit {
  postService = inject(PostService);

  searchPostQuery = signal<string>('');
  postTypeFilter = signal<string>('all');
  postsPage = signal<number>(1);
  pageSize = 10;

  ngOnInit() {
    this.postService.fetchPosts().subscribe();
  }

  allPosts = computed(() => {
    const list = this.postService.getPosts();
    return Array.isArray(list) ? list : [];
  });

  filteredPostsList = computed(() => {
    const type = this.postTypeFilter();
    const query = this.searchPostQuery().trim().toLowerCase();
    let list = this.allPosts();

    if (type !== 'all') {
      list = list.filter(p => p.postType === type);
    }

    if (query) {
      list = list.filter(p =>
        (p.title && p.title.toLowerCase().includes(query)) ||
        (p.description && p.description.toLowerCase().includes(query)) ||
        (p.authorName && p.authorName.toLowerCase().includes(query)) ||
        (p.subjectName && p.subjectName.toLowerCase().includes(query)) ||
        (p.subject && p.subject.toLowerCase().includes(query)) ||
        (p.budget && String(p.budget).includes(query)) ||
        String(p.id).toLowerCase().includes(query)
      );
    }

    return list;
  });

  paginatedPosts = computed(() => {
    const list = this.filteredPostsList();
    const start = (this.postsPage() - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  });

  totalPostsPages = computed(() => Math.ceil(this.filteredPostsList().length / this.pageSize));
  postsStartIndex = computed(() => (this.filteredPostsList().length === 0 ? 0 : (this.postsPage() - 1) * this.pageSize + 1));
  postsEndIndex = computed(() => Math.min(this.postsPage() * this.pageSize, this.filteredPostsList().length));
}

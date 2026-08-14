import { Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PostService } from '../../../../core/services/post.service';
import { StudentPost } from '../../../../core/models/post.model';
import { PostCardComponent } from '../../../../shared/components/post-card/post-card.component';

@Component({
  selector: 'app-saved-posts',
  standalone: true,
  imports: [CommonModule, RouterLink, PostCardComponent],
  template: `
    <div class="space-y-6 md:space-y-8 font-cairo max-w-5xl mx-auto pb-12" dir="rtl">
      
      <div class="flex items-center justify-between border-b border-slate-200/80 pb-4">
        <div>
          <h1 class="text-2xl font-black text-slate-900 flex items-center gap-2">
            <span>🔖</span> المنشورات المحفوظة
          </h1>
          <p class="text-xs text-slate-500 mt-1">المنشورات وطلبات الدروس التي قمت بحفظها للرجوع إليها لاحقاً</p>
        </div>
        
        <a routerLink="/community" class="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-black rounded-xl transition-all border border-indigo-100">
          العودة للمجتمع ←
        </a>
      </div>

      <div *ngIf="savedPosts().length > 0; else emptySavedTpl" class="space-y-6">
        <app-post-card
          *ngFor="let post of savedPosts()"
          [post]="post"
        ></app-post-card>
      </div>

      <ng-template #emptySavedTpl>
        <div class="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-4">
          <div class="w-20 h-20 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center text-3xl mx-auto shadow-inner">🔖</div>
          <h3 class="text-lg font-black text-slate-800">لا توجد منشورات محفوظة حالياً</h3>
          <p class="text-xs text-slate-500 max-w-sm mx-auto leading-relaxed">
            يمكنك حفظ منشورات المدرسين أو طلبات الطلاب بالضغط على أيقونة العلامة المرجعية 🔖 داخل أي منشور.
          </p>
          <a routerLink="/community" class="inline-block px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl transition-all shadow-sm">
            تصفح مجتمع التعلم الآن
          </a>
        </div>
      </ng-template>

    </div>
  `
})
export class SavedPostsComponent implements OnInit {
  postService = inject(PostService);

  savedPosts = computed(() => this.postService.savedPostsList());

  ngOnInit() {
    this.postService.fetchSavedPosts().subscribe();
  }
}

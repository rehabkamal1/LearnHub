import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PostService } from '../../../core/services/post.service';
import { AuthService } from '../../../core/services/auth.service';
import { StudentPost } from '../../../core/models/post.model';
import { PostCardComponent } from '../../../shared/components/post-card/post-card.component';

@Component({
  selector: 'app-student-my-posts',
  standalone: true,
  imports: [CommonModule, RouterLink, PostCardComponent],
  template: `
    <div class="space-y-6 py-4 font-cairo max-w-4xl mx-auto" dir="rtl">
      
      <!-- LINKEDIN "START A POST" BOX HEADER -->
      <div class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm space-y-4">
        <div class="flex items-center gap-3">
          <img [src]="userAvatar" [alt]="userName" class="w-11 h-11 rounded-full object-cover border border-slate-200 shadow-xs">
          
          <!-- LinkedIn-Style Input Trigger Box -->
          <a routerLink="/student/posts/create" class="flex-1 bg-slate-100 hover:bg-slate-200/70 border border-slate-200 rounded-full px-5 py-3 text-xs font-bold text-slate-500 transition-all flex items-center justify-between cursor-pointer">
            <span>✏️ ما هو الدرس أو المادة التي تبحث عنها اليوم يا {{ userName }}؟</span>
            <span class="px-3 py-1 bg-indigo-600 text-white text-[11px] font-black rounded-full shadow-xs">نشر طلب جديد</span>
          </a>
        </div>

        <div class="flex items-center justify-around border-t border-slate-100 pt-3 text-xs text-slate-600 font-bold">
          <a routerLink="/student/posts/create" class="hover:text-indigo-600 flex items-center gap-1.5 transition-colors">
            <span>📚</span> حصص درس خاص
          </a>
          <a routerLink="/student/posts/create" class="hover:text-indigo-600 flex items-center gap-1.5 transition-colors">
            <span>👥</span> مجموعات تقوية
          </a>
          <a routerLink="/student/posts/create" class="hover:text-indigo-600 flex items-center gap-1.5 transition-colors">
            <span>⭐</span> تجهيز اختبارات
          </a>
        </div>
      </div>

      <!-- LINKEDIN POSTS FEED LIST -->
      <div class="space-y-4">
        <div class="flex items-center justify-between px-1">
          <h2 class="text-base font-black text-slate-900 flex items-center gap-1.5">
            <span>🌐</span> طلبات الدروس المنشورة
          </h2>
          <span class="text-xs text-slate-500 font-bold">LinkedIn Style Feed</span>
        </div>

        <div *ngIf="posts.length > 0; else noPostsTpl" class="space-y-4">
          <app-post-card
            *ngFor="let post of posts"
            [post]="post"
          ></app-post-card>
        </div>

        <ng-template #noPostsTpl>
          <div class="bg-white rounded-2xl p-10 border border-slate-200 text-center space-y-3 shadow-sm">
            <div class="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto text-xl font-black">📝</div>
            <h4 class="text-sm font-bold text-slate-900">لم تقم بنشر أي طلبات دروس بعد</h4>
            <p class="text-xs text-slate-500 font-bold">انشر طلبك المنظم بكل سهولة للحصول على عروض المدرسين المعتمدين.</p>
            <a routerLink="/student/posts/create" class="inline-block px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-black">نشر أول طلب درس</a>
          </div>
        </ng-template>
      </div>

    </div>
  `
})
export class StudentMyPostsComponent implements OnInit {
  postService = inject(PostService);
  authService = inject(AuthService);

  ngOnInit() {
    const currentUser = this.authService.currentUser();
    if (currentUser?.id) {
      this.postService.fetchPosts({ myPostsOnly: true }).subscribe();
    } else {
      this.postService.fetchPosts().subscribe();
    }
  }

  get posts(): StudentPost[] {
    const user = this.authService.currentUser();
    const list = this.postService.postsList();
    if (!user?.id) return [];
    
    return list.filter(p => String(p.userId) === String(user.id));
  }

  get userName(): string {
    return this.authService.currentUser()?.name || 'طالب';
  }

  get userAvatar(): string {
    const user = this.authService.currentUser();
    if (user?.avatar) return user.avatar;
    return 'https://ui-avatars.com/api/?name=' + encodeURIComponent(this.userName) + '&background=4c007e&color=fff';
  }
}

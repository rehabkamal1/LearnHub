import { Component, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { PostService } from '../../../../core/services/post.service';
import { AuthService } from '../../../../core/services/auth.service';
import { StudentPost, Subject } from '../../../../core/models/post.model';
import { PostCardComponent } from '../../../../shared/components/post-card/post-card.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-community-feed',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, PostCardComponent],
  template: `
    <div class="space-y-6 md:space-y-8 font-cairo max-w-6xl mx-auto pb-12" dir="rtl">
      
      <!-- HERO BANNER FOR COMMUNITY FEED -->
      <div class="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-white/10">
        <div class="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        
        <div class="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div class="space-y-2 text-center md:text-right">
            <div class="inline-flex items-center gap-2 px-3.5 py-1 bg-white/10 backdrop-blur-md rounded-full text-xs font-bold border border-white/15">
              <span>🌐</span> مجتمع LearnHub التعليمي
            </div>
            <h1 class="text-2xl sm:text-3xl font-black">ملتقى الطلاب والمعلمين الذكي 🚀</h1>
            <p class="text-sm text-indigo-200 max-w-xl leading-relaxed">
              مكانك المخصص لنشر طلبات الحصص، مشاركة التلخيصات والشروحات، والتفاعل المباشر بين المدرسين والطلاب.
            </p>
          </div>

          <div class="flex items-center gap-3">
            <a routerLink="/saved-posts" class="px-5 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-black rounded-2xl border border-white/20 transition-all flex items-center gap-2">
              <span>🔖</span> المنشورات المحفوظة
            </a>
          </div>
        </div>
      </div>

      <!-- SEARCH & FILTER BAR -->
      <div class="bg-white rounded-3xl p-4 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
        
        <!-- Search Keyword Row -->
        <div class="flex flex-col sm:flex-row items-center gap-3">
          <div class="relative flex-1 w-full">
            <input type="text" [(ngModel)]="searchQuery" (input)="onFilterChange()" placeholder="ابحث عن مادة، مدرس، موضوع أو ملخص..." class="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:bg-white rounded-2xl py-3 pr-11 pl-4 text-xs font-bold text-slate-800 outline-none transition-all">
            <span class="absolute inset-y-0 right-0 pr-4 flex items-center text-slate-400 font-bold">🔍</span>
          </div>

          <!-- Subject Dropdown Filter -->
          <div class="w-full sm:w-48">
            <select [(ngModel)]="selectedSubjectId" (change)="onFilterChange()" class="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-3 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500">
              <option value="">جميع المواد 📚</option>
              <option *ngFor="let s of subjects()" [value]="s.id">{{ s.icon }} {{ s.name }}</option>
            </select>
          </div>

          <!-- Grade Level Filter -->
          <div class="w-full sm:w-44">
            <select [(ngModel)]="selectedGrade" (change)="onFilterChange()" class="w-full bg-slate-50 border border-slate-200 rounded-2xl py-3 px-3 text-xs font-bold text-slate-800 outline-none focus:border-indigo-500">
              <option value="">جميع المراحل 🎓</option>
              <option value="الابتدائية">المرحلة الابتدائية</option>
              <option value="الإعدادية">المرحلة الإعدادية</option>
              <option value="ثانوية عامة">الثانوية العامة</option>
              <option value="جامعي">المرحلة الجامعية</option>
            </select>
          </div>
        </div>

        <!-- Post Type Tabs -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-bold scrollbar-none">
          <button (click)="setPostType('all')" [ngClass]="selectedPostType === 'all' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'" class="px-4 py-2 rounded-xl transition-all whitespace-nowrap">
            الكل 🌐
          </button>
          <button (click)="setPostType('student_request')" [ngClass]="selectedPostType === 'student_request' ? 'bg-emerald-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'" class="px-4 py-2 rounded-xl transition-all whitespace-nowrap">
            📚 طلبات الطلاب
          </button>
          <button (click)="setPostType('teacher_post')" [ngClass]="selectedPostType === 'teacher_post' ? 'bg-indigo-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'" class="px-4 py-2 rounded-xl transition-all whitespace-nowrap">
            ✏️ شروحات المعلمين
          </button>
          <button (click)="setPostType('question')" [ngClass]="selectedPostType === 'question' ? 'bg-amber-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'" class="px-4 py-2 rounded-xl transition-all whitespace-nowrap">
            💡 أسئلة واستفسارات
          </button>
          <button (click)="toggleMyPostsOnly()" [ngClass]="myPostsOnly ? 'bg-purple-600 text-white shadow-xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'" class="px-4 py-2 rounded-xl transition-all whitespace-nowrap">
            👤 منشوراتي
          </button>
        </div>

      </div>

      <!-- CREATE POST COMPOSER BOX ("محتاج مساعدة في مادة معينة؟") -->
      <div class="bg-white rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-sm space-y-4">
        
        <div class="flex items-center gap-3 border-b border-slate-100 pb-3">
          <img [src]="authService.currentUser()?.avatar || 'https://ui-avatars.com/api/?name=User&background=4f46e5&color=fff'" class="w-10 h-10 rounded-2xl object-cover border border-slate-200">
          <div>
            <h3 class="text-sm font-black text-slate-900">
              {{ authService.currentUser()?.role === 'teacher' ? 'أضف شريحاً أو إعلاناً تعليمياً جديداً' : 'محتاج مساعدة في مادة معينة؟ اكتب طلبك الآن' }}
            </h3>
            <span class="text-[11px] text-slate-400 font-bold">سيظهر إعلانك فوراً في مجتمع التعلّم</span>
          </div>
        </div>

        <div class="space-y-3 text-xs font-bold">
          
          <!-- Post Type Selector Radio Pills -->
          <div class="flex items-center gap-2">
            <span class="text-slate-500">نوع المنشور:</span>
            <button (click)="newPostType = 'student_request'" [ngClass]="newPostType === 'student_request' ? 'bg-emerald-100 text-emerald-800 border-emerald-300' : 'bg-slate-50 text-slate-600 border-slate-200'" class="px-3 py-1.5 rounded-xl border transition-all">
              📚 طلب درس
            </button>
            <button (click)="newPostType = 'teacher_post'" [ngClass]="newPostType === 'teacher_post' ? 'bg-indigo-100 text-indigo-800 border-indigo-300' : 'bg-slate-50 text-slate-600 border-slate-200'" class="px-3 py-1.5 rounded-xl border transition-all">
              ✏️ شرح/منشور تعليمي
            </button>
            <button (click)="newPostType = 'question'" [ngClass]="newPostType === 'question' ? 'bg-amber-100 text-amber-800 border-amber-300' : 'bg-slate-50 text-slate-600 border-slate-200'" class="px-3 py-1.5 rounded-xl border transition-all">
              💡 سؤال
            </button>
          </div>

          <!-- Description Textarea -->
          <textarea [(ngModel)]="newDescription" rows="3" placeholder="اكتب تفاصيل طلبك أو شرحك هنا... (مثال: محتاج مدرس رياضيات شرح تفاضل وتكامل للثانوية العامة)" class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-bold text-slate-800 focus:border-indigo-500 outline-none resize-none"></textarea>

          <!-- Inputs Grid -->
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label class="block text-slate-600 mb-1">المادة الدراسية</label>
              <select [(ngModel)]="newSubjectId" class="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 outline-none">
                <option [ngValue]="null">اختر المادة...</option>
                <option *ngFor="let s of subjects()" [value]="s.id">{{ s.icon }} {{ s.name }}</option>
              </select>
            </div>

            <div>
              <label class="block text-slate-600 mb-1">المرحلة الدراسية</label>
              <input type="text" [(ngModel)]="newGradeLevel" placeholder="مثال: ثالثة ثانوي" class="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 outline-none">
            </div>

            <div *ngIf="newPostType === 'student_request'">
              <label class="block text-slate-600 mb-1">الميزانية المتوقعة (ج.م)</label>
              <input type="number" [(ngModel)]="newBudget" placeholder="150" class="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 outline-none">
            </div>

            <div *ngIf="newPostType !== 'student_request'">
              <label class="block text-slate-600 mb-1">رابط صورة/ملخص (اختياري)</label>
              <input type="text" [(ngModel)]="newImageUrl" placeholder="https://..." class="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-800 outline-none">
            </div>
          </div>

          <!-- Submit Button -->
          <div class="flex justify-end pt-1">
            <button (click)="submitNewPost()" [disabled]="isSubmittingPost || !newDescription.trim()" class="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white text-xs font-black rounded-2xl shadow-md transition-all flex items-center gap-2 disabled:opacity-50">
              <span>نشر في المجتمع 🚀</span>
            </button>
          </div>

        </div>

      </div>

      <!-- POSTS FEED LIST -->
      <div class="space-y-6">
        
        <div *ngIf="posts().length > 0; else noPostsTpl" class="space-y-6">
          <app-post-card
            *ngFor="let post of posts()"
            [post]="post"
            (actionClicked)="openSubmitProposalModal(post)"
          ></app-post-card>

          <!-- Load More Button -->
          <div *ngIf="hasMorePages()" class="text-center pt-4">
            <button (click)="loadMorePosts()" [disabled]="isLoading()" class="px-8 py-3 bg-white hover:bg-slate-50 text-indigo-600 font-black text-xs rounded-2xl border border-slate-200 shadow-sm transition-all">
              {{ isLoading() ? 'جاري التحميل...' : 'تحميل المزيد من المنشورات 🔽' }}
            </button>
          </div>
        </div>

        <ng-template #noPostsTpl>
          <div class="bg-white rounded-3xl p-12 text-center border border-slate-200/80 space-y-4">
            <div class="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center text-3xl mx-auto shadow-inner">📭</div>
            <h3 class="text-lg font-black text-slate-800">لا توجد منشورات تطابق البحث حالياً</h3>
            <p class="text-xs text-slate-500 max-w-sm mx-auto">جرب تغيير كلمات البحث أو اختيار مادة أخرى أو أضف بوستك الجديد بنفسك.</p>
          </div>
        </ng-template>

      </div>

      <!-- PROPOSAL SUBMISSION MODAL FOR TEACHERS -->
      <div *ngIf="selectedPostForProposal" class="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm">
        <div class="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6">
          <div class="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 class="text-base font-black text-slate-900">تقديم عرض على طلب {{ selectedPostForProposal.authorName }}</h3>
              <span class="text-xs font-bold text-indigo-600 block mt-0.5">المادة: {{ selectedPostForProposal.subjectName || selectedPostForProposal.subject }}</span>
            </div>
            <button (click)="selectedPostForProposal = null" class="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:bg-slate-200">✕</button>
          </div>

          <div class="space-y-4 text-xs font-bold">
            <div>
              <label class="block text-slate-700 mb-1">السعر المقترح للحصة (ج.م)</label>
              <input type="number" [(ngModel)]="proposalRate" class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-bold text-slate-800 outline-none">
            </div>

            <div>
              <label class="block text-slate-700 mb-1">رسالة العرض للطالب</label>
              <textarea [(ngModel)]="proposalMessage" rows="3" placeholder="أهلاً بك! مستعد لبدء الجلسات معك وتغطية كافة النقاط المطلوبة..." class="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 font-medium text-slate-800 outline-none resize-none"></textarea>
            </div>
          </div>

          <div class="flex items-center gap-3 pt-2">
            <button (click)="sendProposal()" class="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-md transition-all">
              إرسال العرض الآن 🚀
            </button>
            <button (click)="selectedPostForProposal = null" class="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-xl">
              إلغاء
            </button>
          </div>
        </div>
      </div>

    </div>
  `
})
export class CommunityFeedComponent implements OnInit {
  postService = inject(PostService);
  authService = inject(AuthService);

  searchQuery: string = '';
  selectedSubjectId: string = '';
  selectedGrade: string = '';
  selectedPostType: string = 'all';
  myPostsOnly: boolean = false;

  newPostType: 'student_request' | 'teacher_post' | 'question' = 'student_request';
  newDescription: string = '';
  newSubjectId: any = null;
  newGradeLevel: string = '';
  newBudget: number = 150;
  newImageUrl: string = '';
  isSubmittingPost: boolean = false;

  selectedPostForProposal: StudentPost | null = null;
  proposalRate: number = 150;
  proposalMessage: string = '';

  subjects = computed(() => this.postService.subjectsList());
  posts = computed(() => this.postService.getPosts());
  isLoading = computed(() => this.postService.isLoading());
  hasMorePages = computed(() => this.postService.hasMorePages());

  ngOnInit() {
    this.fetchFeed();
  }

  fetchFeed(page: number = 1, append: boolean = false) {
    this.postService.fetchPosts({
      search: this.searchQuery,
      postType: this.selectedPostType,
      subjectId: this.selectedSubjectId,
      gradeLevel: this.selectedGrade,
      myPostsOnly: this.myPostsOnly
    }, page, append).subscribe();
  }

  onFilterChange() {
    this.fetchFeed(1, false);
  }

  setPostType(type: string) {
    this.selectedPostType = type;
    this.fetchFeed(1, false);
  }

  toggleMyPostsOnly() {
    this.myPostsOnly = !this.myPostsOnly;
    this.fetchFeed(1, false);
  }

  loadMorePosts() {
    const nextPage = this.postService.currentPage() + 1;
    this.fetchFeed(nextPage, true);
  }

  submitNewPost() {
    if (!this.newDescription.trim()) return;
    this.isSubmittingPost = true;

    this.postService.createPost({
      postType: this.newPostType,
      subjectId: this.newSubjectId,
      gradeLevel: this.newGradeLevel,
      budget: this.newBudget,
      description: this.newDescription,
      imageUrl: this.newImageUrl
    }).subscribe({
      next: () => {
        this.isSubmittingPost = false;
        this.newDescription = '';
        this.newImageUrl = '';
        Swal.fire({
          icon: 'success',
          title: 'تم نشر منشورك في المجتمع بنجاح!',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2500
        });
      },
      error: (err: any) => {
        this.isSubmittingPost = false;
        const msg = err?.error?.message || 'تعذر نشر الطلب حالياً، يرجى التأكد من عدم وجود تعارض في مواعيدك.';
        Swal.fire({
          icon: 'warning',
          title: 'تنبيه تعارض المواعيد ⚠️',
          text: msg,
          confirmButtonColor: '#4c007e'
        });
      }
    });
  }

  openSubmitProposalModal(post: StudentPost) {
    this.selectedPostForProposal = post;
    this.proposalRate = post.budgetPerSession || post.budget || 150;
    this.proposalMessage = 'أهلاً بك! مستعد لبدء الجلسات معك وتغطية كافة النقاط المطلوبة بكفاءة عالية.';
  }

  sendProposal() {
    if (!this.selectedPostForProposal || !this.proposalMessage.trim()) return;
    const user = this.authService.currentUser();
    if (!user) return;

    this.postService.submitProposal(this.selectedPostForProposal.id, {
      teacherId: user.id,
      teacherName: user.name,
      teacherAvatar: user.avatar || '',
      proposedPrice: this.proposalRate,
      message: this.proposalMessage
    }).subscribe({
      next: (res: any) => {
        this.selectedPostForProposal = null;
        Swal.fire({
          icon: 'success',
          title: 'تم إرسال عرضك بنجاح!',
          confirmButtonColor: '#4c007e'
        });
      },
      error: (err: any) => {
        const msg = err?.error?.message || 'تعذر إرسال العرض، يرجى التأكد من عدم وجود تعارض في مواعيدك.';
        Swal.fire({
          icon: 'warning',
          title: 'تنبيه تعارض المواعيد',
          text: msg,
          confirmButtonColor: '#4c007e'
        });
      }
    });
  }
}

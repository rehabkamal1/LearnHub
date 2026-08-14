import { Component, Input, Output, EventEmitter, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { StudentPost, TeacherProposal, PostComment } from '../../../core/models/post.model';
import { PostService } from '../../../core/services/post.service';
import { AuthService } from '../../../core/services/auth.service';
import { SessionService } from '../../../core/services/session.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-post-card',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="bg-white rounded-3xl border border-slate-200/90 p-5 md:p-6 shadow-sm hover:shadow-md transition-all font-cairo text-right space-y-4 relative overflow-hidden" dir="rtl">
      
      <!-- Top Decorator line based on post type -->
      <div class="absolute top-0 inset-x-0 h-1.5" 
           [ngClass]="{
             'bg-gradient-to-r from-emerald-500 to-teal-500': post.postType === 'student_request',
             'bg-gradient-to-r from-indigo-500 to-purple-500': post.postType === 'teacher_post',
             'bg-gradient-to-r from-amber-500 to-orange-500': post.postType === 'question'
           }">
      </div>

      <!-- ================= FACEBOOK / LINKEDIN AUTHOR HEADER ================= -->
      <div class="flex items-start justify-between gap-3 pt-1">
        <div class="flex items-center gap-3">
          <div class="relative">
            <img [src]="post.authorAvatar || getFallbackAvatar()" 
                 [alt]="post.authorName || 'مستخدم'" 
                 class="w-12 h-12 rounded-2xl object-cover border-2 border-slate-100 shadow-sm"
                 width="48" height="48" loading="lazy">
            <div *ngIf="post.authorRole === 'teacher'" class="absolute -bottom-1 -right-1 w-5 h-5 bg-indigo-600 rounded-full text-white flex items-center justify-center text-[10px] shadow-xs" title="معلم معتمد">
              ✓
            </div>
            <div *ngIf="post.authorRole === 'student'" class="absolute -bottom-1 -right-1 w-5 h-5 bg-emerald-500 rounded-full text-white flex items-center justify-center text-[10px] shadow-xs" title="طالب نشط">
              🎓
            </div>
          </div>
          <div>
            <div class="flex items-center gap-2 flex-wrap">
              <h4 class="text-sm font-black text-slate-900 hover:text-indigo-600 transition-colors">{{ post.authorName || 'طالب LearnHub' }}</h4>
              
              <!-- Role Badge -->
              <span *ngIf="post.authorRole === 'teacher'" class="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-black rounded-lg border border-indigo-100/80">
                معلم معتمد ✓
              </span>
              <span *ngIf="post.authorRole === 'student' || !post.authorRole" class="px-2 py-0.5 bg-emerald-50 text-emerald-700 text-[10px] font-black rounded-lg border border-emerald-100/80">
                طالب نشط
              </span>
            </div>
            <div class="flex items-center gap-2 text-[11px] text-slate-400 mt-0.5 font-medium">
              <span>{{ post.createdAt || 'منذ دقائق' }}</span>
              <span>•</span>
              <span class="text-indigo-500 font-bold flex items-center gap-1">
                <span>{{ post.subjectIcon || '📖' }}</span>
                <span>{{ post.subjectName || post.subject || 'عام' }}</span>
              </span>
            </div>
          </div>
        </div>

        <!-- Right Side: Post Type Pill & Save Bookmark -->
        <div class="flex items-center gap-2">
          <span *ngIf="isPostClosed" class="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 text-xs font-black rounded-xl flex items-center gap-1 shadow-2xs">
            🔒 تم قبول عرض (مغلق)
          </span>

          <span [ngClass]="{
            'bg-emerald-50 text-emerald-700 border-emerald-200': post.postType === 'student_request',
            'bg-indigo-50 text-indigo-700 border-indigo-200': post.postType === 'teacher_post',
            'bg-amber-50 text-amber-700 border-amber-200': post.postType === 'question'
          }" class="px-3 py-1 rounded-xl text-xs font-black border shadow-2xs">
            {{ getPostTypeLabel(post.postType) }}
          </span>

          <button (click)="toggleSave()" [title]="post.isSaved ? 'إلغاء الحفظ' : 'حفظ المنشور'" class="w-8 h-8 rounded-xl flex items-center justify-center transition-all" [ngClass]="post.isSaved ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400 hover:text-slate-600'">
            🔖
          </button>
        </div>
      </div>

      <!-- ================= POST BODY & DETAILS ================= -->
      <div class="space-y-3">
        
        <!-- Post Title -->
        <h3 *ngIf="post.title" class="text-base font-black text-slate-900 leading-snug">
          {{ post.title }}
        </h3>

        <!-- Description Details -->
        <p class="text-sm text-slate-700 font-medium leading-relaxed bg-slate-50/80 p-3.5 rounded-2xl border border-slate-100 whitespace-pre-line">
          {{ post.description || post.additionalDetails }}
        </p>

        <!-- Image preview if attached -->
        <div *ngIf="post.imageUrl" class="rounded-2xl overflow-hidden border border-slate-200 shadow-sm max-h-80 bg-slate-900">
          <img [src]="post.imageUrl" alt="صورة المنشور" class="w-full h-full object-cover">
        </div>

        <!-- Student Request Specific Specs Grid -->
        <div *ngIf="post.postType === 'student_request' || post.budgetPerSession || post.budget" class="flex flex-wrap gap-2 text-xs pt-1">
          <span *ngIf="post.gradeLevel" class="px-3 py-1.5 bg-indigo-50 text-indigo-700 font-black rounded-xl border border-indigo-100 flex items-center gap-1.5">
            <span>🎓</span> {{ post.gradeLevel }}
          </span>

          <span *ngIf="post.budgetPerSession || post.budget" class="px-3 py-1.5 bg-emerald-50 text-emerald-700 font-black rounded-xl border border-emerald-100 flex items-center gap-1.5">
            <span>💰</span> الميزانية: {{ post.budgetPerSession || post.budget }} ج.م/حصة
          </span>

          <span *ngIf="post.preferredDays && post.preferredDays.length > 0" class="px-3 py-1.5 bg-purple-50 text-purple-700 font-bold rounded-xl border border-purple-100 flex items-center gap-1.5">
            <span>⏰</span> {{ formatDays(post.preferredDays) }}
          </span>
        </div>

      </div>

      <!-- ================= FACEBOOK REACTION COUNTERS ================= -->
      <div class="flex items-center justify-between text-xs text-slate-500 font-bold px-1 py-1 border-t border-slate-100">
        <div class="flex items-center gap-1.5">
          <span class="w-5 h-5 rounded-full bg-red-500 text-white flex items-center justify-center text-[10px]">❤️</span>
          <span class="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center text-[10px]">👍</span>
          <span class="mr-1 text-slate-700 font-black">{{ post.likesCount || 0 }} تفاعل</span>
        </div>
        <div class="flex items-center gap-2 text-slate-500">
          <button (click)="toggleCommentsDrawer()" class="hover:text-indigo-600 transition-colors">
            {{ post.commentsCount || commentsList.length || 0 }} تعليق
          </button>
          <span>•</span>
          <button (click)="toggleProposalsDrawer()" [ngClass]="(post.proposalsCount || proposalsList.length) > 0 ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-slate-50 text-slate-600 border-slate-200'" class="px-2.5 py-1 rounded-xl border text-[11px] font-black hover:scale-105 transition-all flex items-center gap-1 cursor-pointer">
            <span>📩 {{ post.proposalsCount || proposalsList.length || 0 }} عرض مقدم</span>
            <span>{{ showProposals ? '▲' : '▼' }}</span>
          </button>
        </div>
      </div>

      <!-- ================= FACEBOOK INTERACTION ACTION BAR ================= -->
      <div class="pt-2 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-1 text-xs font-bold text-slate-600">
        
        <!-- Like Action Button -->
        <button (click)="toggleLike()" 
                [ngClass]="post.isLiked ? 'text-indigo-600 bg-indigo-50 font-black' : 'hover:bg-slate-50 text-slate-600'" 
                class="py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition-all">
          <span class="text-base">{{ post.isLiked ? '❤️' : '👍' }}</span>
          <span>{{ post.isLiked ? 'أعجبك' : 'إعجاب' }}</span>
        </button>

        <!-- Comment Toggle Button -->
        <button (click)="toggleCommentsDrawer()" 
                [ngClass]="showComments ? 'text-indigo-600 bg-indigo-50 font-black' : 'hover:bg-slate-50 text-slate-600'"
                class="py-2 px-3 rounded-xl flex items-center justify-center gap-2 transition-all">
          <span class="text-base">💬</span>
          <span>تعليق</span>
        </button>

        <!-- Send Proposal (ONLY FOR TEACHER ON STUDENT REQUEST) -->
        <ng-container *ngIf="isTeacherUser() && post.postType === 'student_request'">
          <button *ngIf="!isPostClosed && !myExistingProposal" 
                  (click)="onSendProposalClick()" 
                  class="py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl flex items-center justify-center gap-1.5 shadow-xs transition-all col-span-2 sm:col-span-1">
            <span class="text-base">📩</span>
            <span>قدم عرض</span>
          </button>

          <button *ngIf="isPostClosed" 
                  disabled 
                  class="py-2 px-3 bg-slate-100 text-slate-500 font-black rounded-xl flex items-center justify-center gap-1.5 border border-slate-200 opacity-80 cursor-not-allowed col-span-2 sm:col-span-1">
            <span class="text-base">🔒</span>
            <span>تم قبول عرض آخر</span>
          </button>

          <button *ngIf="!isPostClosed && myExistingProposal" 
                  disabled 
                  class="py-2 px-3 bg-indigo-50 text-indigo-700 font-black rounded-xl flex items-center justify-center gap-1.5 border border-indigo-200 opacity-90 cursor-default col-span-2 sm:col-span-1">
            <span class="text-base">💬</span>
            <span>قدمت عرضاً بالفعل</span>
          </button>
        </ng-container>

        <!-- Share Action Button -->
        <button (click)="sharePost()" class="py-2 px-3 hover:bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center gap-2 transition-all" [ngClass]="{'col-span-2 sm:col-span-1': !(isTeacherUser() && post.postType === 'student_request')}">
          <span class="text-base">🔗</span>
          <span>مشاركة</span>
        </button>

      </div>

      <!-- ================= INLINE PROPOSALS DRAWER ================= -->
      <div *ngIf="showProposals" class="bg-gradient-to-br from-emerald-50/70 to-indigo-50/70 p-4 rounded-2xl border border-emerald-200/80 space-y-4 animate-fade-in mt-2">
        <div class="flex items-center justify-between">
          <h4 class="text-xs font-black text-emerald-950 flex items-center gap-1.5">
            <span>📩</span> العروض المقدمة من المعلمين المعتمدين ({{ proposalsList.length }})
          </h4>
          <span class="text-[10px] text-slate-500 font-bold">تواصل واقبل العرض لبدء السيشن</span>
        </div>

        <div *ngIf="isLoadingProposals" class="text-center py-4 text-xs text-indigo-600 font-bold">
          جاري تحميل عروض المعلمين... ⏳
        </div>

        <div *ngIf="!isLoadingProposals && proposalsList.length > 0" class="space-y-3">
          <div *ngFor="let prop of proposalsList" class="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div class="flex items-center justify-between gap-3">
              <div class="flex items-center gap-3 cursor-pointer group" (click)="goToTeacherProfile(prop.teacherId)">
                <img [src]="prop.teacherAvatar" [alt]="prop.teacherName" class="w-10 h-10 rounded-2xl object-cover border border-slate-200 shadow-xs group-hover:scale-105 transition-transform">
                <div>
                  <h5 class="text-xs font-black text-slate-900 group-hover:text-indigo-600 transition-colors flex items-center gap-1">
                    <span>{{ prop.teacherName }}</span>
                    <span class="text-[10px] text-indigo-500 font-bold bg-indigo-50 px-1.5 py-0.5 rounded">بروفايل 👤</span>
                  </h5>
                  <span class="text-[10px] text-indigo-600 font-black">معلم معتمد ✓</span>
                </div>
              </div>
              <div class="text-left">
                <span class="text-sm font-black text-emerald-600 block">{{ prop.price || prop.proposedPrice || 150 }} ج.م</span>
                <span class="text-[10px] text-slate-400 font-bold">لكل سيشن</span>
              </div>

            </div>

            <p class="text-xs text-slate-700 font-medium leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100">
              "{{ prop.message }}"
            </p>

            <div class="flex items-center justify-between pt-1">
              <span [ngClass]="prop.status === 'accepted' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-amber-100 text-amber-800 border-amber-200'" class="px-3 py-1 rounded-xl text-[11px] font-black border">
                {{ prop.status === 'accepted' ? '✓ تم قبول العرض' : '⏳ قيد الانتظار' }}
              </span>

              <button *ngIf="prop.status !== 'accepted'" (click)="acceptProposal(prop)" [disabled]="isAcceptingProposal" class="px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white text-xs font-black rounded-xl shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50">
                <span>قبول العرض والانتقال للحجز ✓</span>
              </button>
            </div>
          </div>
        </div>

        <div *ngIf="!isLoadingProposals && proposalsList.length === 0" class="text-center py-6 bg-white rounded-2xl border border-slate-200/60 space-y-1">
          <p class="text-xs text-slate-600 font-bold">لا توجد عروض مقدمة على هذا الطلب حتى الآن.</p>
          <p class="text-[11px] text-slate-400">سيتم تنبيهك فور تقديم معلم معتمد لعرض جديد.</p>
        </div>
      </div>

      <!-- ================= INLINE COMMENT DRAWER ================= -->
      <div *ngIf="showComments" class="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-4 animate-fade-in mt-2">

        
        <!-- Add Comment Form -->
        <div class="flex items-start gap-2.5">
          <img [src]="authService.currentUser()?.avatar || getFallbackAvatar()" class="w-9 h-9 rounded-xl object-cover border border-slate-200">
          <div class="flex-1 space-y-2">
            <textarea [(ngModel)]="newCommentText" rows="2" placeholder="اكتب تعليقك أو استفسارك هنا..." class="w-full bg-white border border-slate-200 rounded-xl p-2.5 text-xs font-medium text-slate-800 focus:border-indigo-500 outline-none resize-none shadow-inner"></textarea>
            <div class="flex justify-end">
              <button (click)="submitComment()" [disabled]="isSubmittingComment || !newCommentText.trim()" class="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl transition-all shadow-xs flex items-center gap-1 disabled:opacity-50">
                <span>تعليق ✈️</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Comments List -->
        <div class="space-y-3 pt-2">
          <h4 class="text-xs font-black text-slate-700 flex items-center gap-1">
            <span>💬</span> التعليقات ({{ commentsList.length }})
          </h4>

          <div *ngIf="isLoadingComments" class="text-center py-4 text-xs text-slate-400">جاري تحميل التعليقات...</div>

          <div *ngIf="!isLoadingComments && commentsList.length > 0" class="space-y-2.5">
            <div *ngFor="let c of commentsList" class="bg-white p-3 rounded-2xl border border-slate-200/60 space-y-1 text-xs">
              <div class="flex items-center justify-between">
                <div class="flex items-center gap-2">
                  <img [src]="c.authorAvatar" [alt]="c.authorName" class="w-7 h-7 rounded-full object-cover">
                  <div>
                    <span class="font-bold text-slate-900 block">{{ c.authorName }}</span>
                    <span class="text-[10px] text-slate-400 block">{{ c.createdAt }}</span>
                  </div>
                </div>
                <span *ngIf="c.authorRole === 'teacher'" class="px-2 py-0.5 bg-indigo-50 text-indigo-700 text-[9px] font-black rounded-md">معلم</span>
              </div>
              <p class="text-slate-700 font-medium pt-1 text-[11px] leading-relaxed pr-9">
                {{ c.comment }}
              </p>
            </div>
          </div>

          <p *ngIf="!isLoadingComments && commentsList.length === 0" class="text-[11px] text-slate-400 text-center py-2">
            لا توجد تعليقات بعد. كن أول من يعلق!
          </p>
        </div>

      </div>

    </div>
  `
})
export class PostCardComponent implements OnInit {
  @Input() post!: StudentPost;
  @Output() actionClicked = new EventEmitter<StudentPost>();

  postService = inject(PostService);
  authService = inject(AuthService);
  sessionService = inject(SessionService);
  router = inject(Router);

  showComments: boolean = false;
  isLoadingComments: boolean = false;
  commentsList: PostComment[] = [];
  newCommentText: string = '';
  isSubmittingComment: boolean = false;

  showProposals: boolean = false;
  isLoadingProposals: boolean = false;
  proposalsList: TeacherProposal[] = [];
  isAcceptingProposal: boolean = false;

  ngOnInit() {
    if (this.isTeacherUser() || (this.post?.proposalsCount && this.post.proposalsCount > 0)) {
      this.loadProposals();
    }
  }

  get isPostClosed(): boolean {
    if (!this.post) return false;
    return this.post.status === 'closed' || this.post.status === 'accepted' || this.proposalsList.some(p => p.status === 'accepted');
  }

  get myExistingProposal(): TeacherProposal | undefined {
    const user = this.authService.currentUser();
    if (!user || user.role !== 'teacher') return undefined;
    return this.proposalsList.find(p => String(p.teacherId) === String(user.id) || p.teacherId === user.id);
  }

  isTeacherUser(): boolean {
    const user = this.authService.currentUser();
    return user?.role === 'teacher';
  }

  getPostTypeLabel(type?: string): string {
    switch (type) {
      case 'teacher_post': return '✏️ منشور تعليمي';
      case 'question': return '💡 سؤال وتطوير';
      default: return '📚 طلب مدرس';
    }
  }

  getFallbackAvatar(): string {
    return 'https://ui-avatars.com/api/?name=User&background=4f46e5&color=fff';
  }

  formatDays(days: any): string {
    if (Array.isArray(days)) return days.join(', ');
    if (typeof days === 'string') return days;
    return 'حسب الاتفاق';
  }

  toggleLike() {
    this.postService.toggleLike(this.post.id).subscribe();
  }

  toggleSave() {
    this.postService.toggleSave(this.post.id).subscribe({
      next: (res) => {
        Swal.fire({
          icon: 'success',
          title: res.saved ? 'تم حفظ المنشور' : 'تم إلغاء حفظ المنشور',
          toast: true,
          position: 'top-end',
          showConfirmButton: false,
          timer: 2000
        });
      }
    });
  }

  toggleCommentsDrawer() {
    this.showComments = !this.showComments;
    if (this.showComments && this.commentsList.length === 0) {
      this.loadComments();
    }
  }

  loadComments() {
    this.isLoadingComments = true;
    this.postService.fetchComments(this.post.id).subscribe({
      next: (res) => {
        this.commentsList = res;
        this.isLoadingComments = false;
      },
      error: () => this.isLoadingComments = false
    });
  }

  submitComment() {
    if (!this.newCommentText.trim()) return;
    this.isSubmittingComment = true;
    this.postService.addComment(this.post.id, this.newCommentText).subscribe({
      next: (res) => {
        this.isSubmittingComment = false;
        this.newCommentText = '';
        this.loadComments();
      },
      error: () => this.isSubmittingComment = false
    });
  }

  onSendProposalClick() {
    if (this.isPostClosed) {
      Swal.fire({
        icon: 'warning',
        title: 'الطلب مغلق 🔒',
        text: 'تم قبول عرض معلم آخر على هذا الطلب بالفعل ولا يمكن استقبال عروض جديدة.',
        confirmButtonColor: '#4c007e'
      });
      return;
    }

    if (this.myExistingProposal) {
      Swal.fire({
        icon: 'info',
        title: 'عرض سابق 💬',
        text: 'لقد قدمت عرضاً بالفعل على هذا الطلب بقيمة ' + (this.myExistingProposal.price || this.myExistingProposal.proposedPrice) + ' ج.م.',
        confirmButtonColor: '#4c007e'
      });
      return;
    }

    this.actionClicked.emit(this.post);
  }

  toggleProposalsDrawer() {
    this.showProposals = !this.showProposals;
    if (this.showProposals && this.proposalsList.length === 0) {
      this.loadProposals();
    }
  }

  loadProposals() {
    this.isLoadingProposals = true;
    this.postService.fetchProposals(this.post.id).subscribe({
      next: (res) => {
        this.proposalsList = res;
        this.isLoadingProposals = false;
      },
      error: () => this.isLoadingProposals = false
    });
  }

  acceptProposal(proposal: TeacherProposal) {
    const rate = proposal.price || proposal.proposedPrice || 150;
    Swal.fire({
      title: 'تأكيد قبول عرض المعلم؟ 🎯',
      text: `هل ترغب في قبول عرض ${proposal.teacherName} بمبلغ ${rate} ج.م؟`,

      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'نعم، قبول العرض وتأكيد الحجز',
      cancelButtonText: 'إلغاء',
      confirmButtonColor: '#059669',
      cancelButtonColor: '#64748b'
    }).then((result) => {
      if (result.isConfirmed) {
        this.isAcceptingProposal = true;
        this.postService.acceptProposal(proposal.id).subscribe({
          next: () => {
            this.isAcceptingProposal = false;
            proposal.status = 'accepted';
            this.post.status = 'closed';
            Swal.fire({
              icon: 'success',
              title: 'تم قبول العرض بنجاح! 🎉',
              text: 'تمت إحالة الطلب بنجاح وإغلاق المنشور. يمكنك الآن متابعة حصصك والسداد.',
              confirmButtonColor: '#4f46e5'
            }).then(() => {
              const role = (this.authService.currentUser()?.role || 'student').toLowerCase();
              this.router.navigate([`/${role}/sessions`]);
            });
          },
          error: (err: any) => {
            this.isAcceptingProposal = false;
            const msg = err?.error?.message || 'تعذر قبول العرض حالياً، يرجى المحاولة لاحقاً.';
            Swal.fire({
              icon: 'warning',
              title: 'تنبيه تعارض المواعيد ⚠️',
              text: msg,
              confirmButtonColor: '#4f46e5'
            });
          }
        });
      }
    });
  }

  sharePost() {
    const url = window.location.origin + '/community';
    navigator.clipboard?.writeText(url);
    Swal.fire({
      icon: 'success',
      title: 'تم نسخ رابط المجتمع!',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2000
    });
  }

  goToTeacherProfile(teacherId: string | number) {
    if (!teacherId) return;
    const cleanId = String(teacherId).replace('usr_teacher_', '').replace('t_', '');
    this.router.navigate(['/teachers', cleanId]);
  }
}


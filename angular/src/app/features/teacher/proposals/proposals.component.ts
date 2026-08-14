import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { PostService } from '../../../core/services/post.service';
import { AuthService } from '../../../core/services/auth.service';
import { StudentPost, TeacherProposal } from '../../../core/models/post.model';
import { PostCardComponent } from '../../../shared/components/post-card/post-card.component';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-teacher-proposals',
  standalone: true,
  imports: [CommonModule, FormsModule, PostCardComponent],
  template: `
    <div class="space-y-6 py-4 font-cairo max-w-4xl mx-auto" dir="rtl">
      
      <!-- LINKEDIN STYLE BANNER HEADER -->
      <div class="bg-white border border-slate-200/90 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div class="inline-flex items-center gap-1.5 px-3 py-1 bg-indigo-50 text-indigo-700 text-xs font-black rounded-full border border-indigo-100 mb-2">
            <span>🌐 LinkedIn-Style EdTech Feed</span>
          </div>
          <h1 class="text-xl font-black text-slate-900">طلبات الدروس المنشورة وعروضي</h1>
          <p class="text-xs text-slate-500 font-bold mt-1">تصفح طلبات الطلاب، علق أو قدم عرض سعر فورياً كـ تعليق مباشر.</p>
        </div>

        <div class="flex items-center gap-2">
          <button 
            (click)="activeTab = 'available'" 
            [class]="activeTab === 'available' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
            class="px-4 py-2 rounded-xl text-xs font-black transition-all"
          >
            🔍 طلبات الدروس ({{ posts.length }})
          </button>
          <button 
            (click)="activeTab = 'my-proposals'" 
            [class]="activeTab === 'my-proposals' ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'"
            class="px-4 py-2 rounded-xl text-xs font-black transition-all"
          >
            📤 عروضي المقدمة ({{ myProposals.length }})
          </button>
        </div>
      </div>

      <!-- TAB 1: LINKEDIN POSTS FEED -->
      <div *ngIf="activeTab === 'available'" class="space-y-4">
        <div *ngIf="posts.length > 0; else noPostsTpl" class="space-y-4">
          <app-post-card
            *ngFor="let post of posts"
            [post]="post"
          ></app-post-card>
        </div>

        <ng-template #noPostsTpl>
          <div class="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-3 shadow-sm">
            <div class="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto text-xl font-black">🔍</div>
            <h4 class="text-sm font-bold text-slate-900">لا توجد طلبات دروس متاحة حالياً</h4>
            <p class="text-xs text-slate-500 font-bold">سيتم إشعارك فور قيام الطلاب بنشر طلبات جديدة.</p>
          </div>
        </ng-template>
      </div>

      <!-- TAB 2: MY SUBMITTED PROPOSALS -->
      <div *ngIf="activeTab === 'my-proposals'" class="space-y-4">
        <div *ngIf="myProposals.length > 0; else noMyPropsTpl" class="space-y-3">
          <div *ngFor="let prop of myProposals" class="bg-white border border-slate-200/90 rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div class="space-y-1.5">
              <div class="flex items-center gap-2">
                <span class="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-xs font-black rounded-lg border border-indigo-100">
                  {{ prop.postSubject || 'طلب درس' }}
                </span>
                <span class="text-xs text-slate-500 font-bold">الطالب: {{ prop.studentName || 'طالب LearnHub' }}</span>
              </div>
              <p class="text-xs text-slate-700 font-medium">
                رسالتك المقترحة: "{{ prop.message }}"
              </p>
              <span class="text-[10px] text-slate-400 block font-bold">تاريخ التقديم: {{ prop.createdAt || 'مؤخراً' }}</span>
            </div>

            <div class="flex items-center gap-4 border-t md:border-t-0 md:border-r border-slate-100 pt-3 md:pt-0 md:pr-4 w-full md:w-auto justify-between md:justify-end">
              <div>
                <span class="text-[10px] font-bold text-slate-400 block">العرض</span>
                <span class="text-base font-black text-emerald-700">{{ prop.proposedPrice }} ج.م</span>
              </div>

              <div>
                <span *ngIf="prop.status === 'accepted'" class="px-3 py-1 bg-emerald-100 text-emerald-800 rounded-full text-xs font-black border border-emerald-200">
                  تم القبول 🟢
                </span>
                <span *ngIf="prop.status === 'rejected'" class="px-3 py-1 bg-rose-100 text-rose-800 rounded-full text-xs font-black border border-rose-200">
                  مرفوض 🔴
                </span>
                <span *ngIf="!prop.status || prop.status === 'pending'" class="px-3 py-1 bg-amber-100 text-amber-800 rounded-full text-xs font-black border border-amber-200">
                  قيد الانتظار ⏳
                </span>
              </div>
            </div>
          </div>
        </div>

        <ng-template #noMyPropsTpl>
          <div class="bg-white rounded-2xl p-8 border border-slate-200 text-center space-y-3 shadow-sm">
            <div class="w-12 h-12 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center mx-auto text-xl font-black">📤</div>
            <h4 class="text-sm font-bold text-slate-900">لم تقدم أي عروض بعد</h4>
            <p class="text-xs text-slate-500 font-bold">اختر أحد طلبات الطلاب المتاحة وقدم عرضك كـ تعليق للبدء في حجز الحصص.</p>
          </div>
        </ng-template>
      </div>

    </div>
  `
})
export class TeacherProposalsComponent implements OnInit {
  postService = inject(PostService);
  authService = inject(AuthService);

  activeTab: 'available' | 'my-proposals' = 'available';
  myProposals: TeacherProposal[] = [];

  get posts(): StudentPost[] {
    return this.postService.postsList();
  }

  ngOnInit() {
    this.postService.fetchPosts().subscribe();
    this.loadMyProposals();
  }

  loadMyProposals() {
    const user = this.authService.currentUser();
    if (user) {
      this.postService.fetchTeacherProposals(user.id).subscribe({
        next: (res: TeacherProposal[]) => {
          this.myProposals = res || [];
        }
      });
    }
  }
}

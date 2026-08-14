import { Component, inject, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { TeacherService } from '../../../core/services/teacher.service';
import { AdvertisementService } from '../../../core/services/advertisement.service';
import { SessionService } from '../../../core/services/session.service';
import { PostService } from '../../../core/services/post.service';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';
import { environment } from '../../../../environments/environment';
import Swal from 'sweetalert2';

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'teacher' | 'parent' | 'admin';
  phone?: string;
  avatar?: string;
  created_at?: string;
}

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, StarRatingComponent],
  template: `
    <div class="space-y-6 md:space-y-8 font-cairo text-right" dir="rtl">
      
      <!-- WELCOME BANNER -->
      <div *ngIf="authService.currentUser() as user" class="relative overflow-hidden bg-gradient-to-br from-slate-900 via-slate-800 to-purple-950 text-white rounded-3xl p-6 sm:p-8 shadow-2xl flex flex-col md:flex-row items-center justify-between gap-6 border border-white/10">
        
        <!-- Decorative elements -->
        <div class="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3"></div>
        <div class="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl translate-y-1/3 -translate-x-1/3"></div>

        <div class="flex flex-col sm:flex-row items-center sm:items-start md:items-center text-center sm:text-right gap-5 relative z-10">
          <div class="relative">
            <img [src]="user.avatar" [alt]="user.name" class="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white/20 shadow-xl" width="80" height="80">
            <div class="absolute -bottom-2 -left-2 bg-amber-400 text-slate-900 text-[10px] font-black px-2.5 py-0.5 rounded-full shadow-lg border border-slate-900 flex items-center gap-1">
              👑 أدمن النظام
            </div>
          </div>
          <div>
            <h1 class="text-xl sm:text-2xl md:text-3xl font-black drop-shadow-md">لوحة تحكم النظام المركزية</h1>
            <p class="text-xs sm:text-sm text-slate-300 mt-1 max-w-xl leading-relaxed">
              إدارة مستخدمي المنصة، متابعة الحجوزات والجلسات، توثيق المعلمين، والتحكم في إعلانات النظام بصفحات مستقلة.
            </p>
          </div>
        </div>

        <div class="flex items-center gap-3 relative z-10">
          <button (click)="openAddUserModal()" class="px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white rounded-xl text-xs font-black shadow-lg transition-all flex items-center gap-2 cursor-pointer">
            <span>+ إضافة مستخدم جديد</span>
          </button>
        </div>
      </div>

      <!-- MAIN TAB NAVIGATION BAR -->
      <div class="bg-white rounded-2xl p-2 border border-slate-200/80 shadow-sm flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        
        <button (click)="activeTab.set('overview')" 
          [class.bg-purple-950]="activeTab() === 'overview'" 
          [class.text-white]="activeTab() === 'overview'"
          [class.text-slate-600]="activeTab() !== 'overview'"
          [class.hover:bg-slate-100]="activeTab() !== 'overview'"
          class="px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer">
          <span>📊 الإحصائيات العامة</span>
        </button>

        <button (click)="activeTab.set('users')" 
          [class.bg-purple-950]="activeTab() === 'users'" 
          [class.text-white]="activeTab() === 'users'"
          [class.text-slate-600]="activeTab() !== 'users'"
          [class.hover:bg-slate-100]="activeTab() !== 'users'"
          class="px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer">
          <span>👥 المستخدمون</span>
          <span class="px-2 py-0.5 rounded-full text-[10px]" [class.bg-white/20]="activeTab() === 'users'" [class.bg-slate-100]="activeTab() !== 'users'">{{ usersList().length }}</span>
        </button>

        <button (click)="activeTab.set('teachers')" 
          [class.bg-purple-950]="activeTab() === 'teachers'" 
          [class.text-white]="activeTab() === 'teachers'"
          [class.text-slate-600]="activeTab() !== 'teachers'"
          [class.hover:bg-slate-100]="activeTab() !== 'teachers'"
          class="px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer">
          <span>🛡️ المعلمون والتوثيق</span>
          <span class="px-2 py-0.5 rounded-full text-[10px]" [class.bg-white/20]="activeTab() === 'teachers'" [class.bg-slate-100]="activeTab() !== 'teachers'">{{ allTeachers().length }}</span>
        </button>

        <button (click)="activeTab.set('sessions')" 
          [class.bg-purple-950]="activeTab() === 'sessions'" 
          [class.text-white]="activeTab() === 'sessions'"
          [class.text-slate-600]="activeTab() !== 'sessions'"
          [class.hover:bg-slate-100]="activeTab() !== 'sessions'"
          class="px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer">
          <span>📅 الحصص والجلسات</span>
          <span class="px-2 py-0.5 rounded-full text-[10px]" [class.bg-white/20]="activeTab() === 'sessions'" [class.bg-slate-100]="activeTab() !== 'sessions'">{{ totalSessionsCount() }}</span>
        </button>

        <button (click)="activeTab.set('posts')" 
          [class.bg-purple-950]="activeTab() === 'posts'" 
          [class.text-white]="activeTab() === 'posts'"
          [class.text-slate-600]="activeTab() !== 'posts'"
          [class.hover:bg-slate-100]="activeTab() !== 'posts'"
          class="px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer">
          <span>📝 الطلبات والمنشورات</span>
          <span class="px-2 py-0.5 rounded-full text-[10px]" [class.bg-white/20]="activeTab() === 'posts'" [class.bg-slate-100]="activeTab() !== 'posts'">{{ allPosts().length }}</span>
        </button>

        <button (click)="activeTab.set('ads')" 
          [class.bg-purple-950]="activeTab() === 'ads'" 
          [class.text-white]="activeTab() === 'ads'"
          [class.text-slate-600]="activeTab() !== 'ads'"
          [class.hover:bg-slate-100]="activeTab() !== 'ads'"
          class="px-4 py-2.5 rounded-xl text-xs font-black transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer">
          <span>📢 الإعلانات</span>
          <span class="px-2 py-0.5 rounded-full text-[10px]" [class.bg-white/20]="activeTab() === 'ads'" [class.bg-slate-100]="activeTab() !== 'ads'">{{ allAds().length }}</span>
        </button>

      </div>

      <!-- ================= TAB 1: OVERVIEW & SYSTEM STATS ================= -->
      <div *ngIf="activeTab() === 'overview'" class="space-y-6">
        
        <!-- STATS OVERVIEW CARDS -->
        <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden group">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 font-black text-xl flex items-center justify-center">👥</div>
              <div>
                <span class="text-2xl font-black text-slate-900 tracking-tight">{{ usersList().length }}</span>
                <span class="text-xs text-slate-500 font-bold block mt-0.5">إجمالي المستخدمين</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden group">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-2xl bg-purple-50 text-purple-600 font-black text-xl flex items-center justify-center">🛡️</div>
              <div>
                <span class="text-2xl font-black text-slate-900 tracking-tight">{{ verifiedTeachersCount() }} / {{ allTeachers().length }}</span>
                <span class="text-xs text-slate-500 font-bold block mt-0.5">معلمين موثقين</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden group">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 font-black text-xl flex items-center justify-center">📅</div>
              <div>
                <span class="text-2xl font-black text-slate-900 tracking-tight">{{ totalSessionsCount() }}</span>
                <span class="text-xs text-slate-500 font-bold block mt-0.5">حجوزات الحصص</span>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-sm relative overflow-hidden group">
            <div class="flex items-center gap-4">
              <div class="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 font-black text-xl flex items-center justify-center">📢</div>
              <div>
                <span class="text-2xl font-black text-slate-900 tracking-tight">{{ allAds().length }}</span>
                <span class="text-xs text-slate-500 font-bold block mt-0.5">إعلانات نشطة</span>
              </div>
            </div>
          </div>
        </div>

        <!-- QUICK ACTIONS & SYSTEM RECENT ACTIVITY -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <h3 class="text-base font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <span>⚡ إجراءات سريعة للأدمن</span>
            </h3>
            <div class="grid grid-cols-2 gap-3">
              <button (click)="activeTab.set('users'); openAddUserModal()" class="p-3.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-900 rounded-xl text-xs font-bold text-right transition-all flex items-center gap-2">
                <span>➕ إضافة مستخدم جديد</span>
              </button>
              <button (click)="activeTab.set('teachers')" class="p-3.5 bg-purple-50 hover:bg-purple-100 text-purple-900 rounded-xl text-xs font-bold text-right transition-all flex items-center gap-2">
                <span>🛡️ مراجعة التوثيقات</span>
              </button>
              <button (click)="activeTab.set('sessions')" class="p-3.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 rounded-xl text-xs font-bold text-right transition-all flex items-center gap-2">
                <span>📅 متابعة الجلسات</span>
              </button>
              <button (click)="activeTab.set('ads'); openAddAdModal()" class="p-3.5 bg-amber-50 hover:bg-amber-100 text-amber-900 rounded-xl text-xs font-bold text-right transition-all flex items-center gap-2">
                <span>📢 إنشاء إعلان ترويجي</span>
              </button>
            </div>
          </div>

          <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-4">
            <h3 class="text-base font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
              <span>🕒 آخر المسجلين بالنظام</span>
            </h3>
            <div class="space-y-3">
              <div *ngFor="let u of usersList().slice(0, 4)" class="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
                <div class="flex items-center gap-3">
                  <img [src]="u.avatar" [alt]="u.name" class="w-9 h-9 rounded-xl object-cover border border-slate-200" width="36" height="36" loading="lazy">
                  <div>
                    <span class="text-xs font-black text-slate-900 block">{{ u.name }}</span>
                    <span class="text-[10px] text-slate-400 font-mono">{{ u.email }}</span>
                  </div>
                </div>
                <span class="px-2.5 py-0.5 rounded-lg text-[10px] font-black border"
                  [ngClass]="{
                    'bg-indigo-50 text-indigo-700 border-indigo-100': u.role === 'teacher',
                    'bg-emerald-50 text-emerald-700 border-emerald-100': u.role === 'student',
                    'bg-amber-50 text-amber-700 border-amber-100': u.role === 'parent',
                    'bg-purple-50 text-purple-700 border-purple-100': u.role === 'admin'
                  }">
                  {{ getRoleBadge(u.role) }}
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>

      <!-- ================= TAB 2: USERS MANAGEMENT PAGE (WITH PAGINATION) ================= -->
      <div *ngIf="activeTab() === 'users'" class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 class="text-lg font-black text-slate-900">إدارة مستخدمي المنصة (جميع الرتب)</h3>
            <p class="text-xs text-slate-500 mt-1">تعديل الأدوار، إضافة حسابات، إجراء محاثات، والحذف فوراً.</p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <!-- Filter By Role -->
            <select [ngModel]="selectedRoleFilter()" (ngModelChange)="selectedRoleFilter.set($event); usersPage.set(1)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800">
              <option value="all">جميع الرتب</option>
              <option value="student">طلاب (Students)</option>
              <option value="teacher">معلمون (Teachers)</option>
              <option value="parent">أولياء أمور (Parents)</option>
              <option value="admin">مسؤولو النظام (Admins)</option>
            </select>

            <input [ngModel]="searchUserQuery()" (ngModelChange)="searchUserQuery.set($event); usersPage.set(1)" placeholder="بحث باسم المستخدم أو الايميل..." class="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 w-52 focus:ring-2 focus:ring-purple-500">
            
            <button (click)="openAddUserModal()" class="px-4 py-2 bg-purple-950 hover:bg-purple-900 text-white rounded-xl text-xs font-black shadow-sm transition-all cursor-pointer">
              + إضافة مستخدم
            </button>
          </div>
        </div>

        <!-- Users Table -->
        <div class="overflow-x-auto rounded-xl border border-slate-200/80">
          <table class="w-full text-xs text-right text-slate-700">
            <thead class="bg-slate-50 text-slate-900 font-bold border-b border-slate-200">
              <tr>
                <th class="p-3.5 whitespace-nowrap">المستخدم</th>
                <th class="p-3.5 whitespace-nowrap">البريد الإلكتروني</th>
                <th class="p-3.5 whitespace-nowrap">الرتبة</th>
                <th class="p-3.5 whitespace-nowrap">رقم الهاتف</th>
                <th class="p-3.5 whitespace-nowrap">التسجيل</th>
                <th class="p-3.5 text-center whitespace-nowrap">الإجراءات</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngFor="let u of paginatedUsers()" class="hover:bg-slate-50/80 transition-colors">
                <td class="p-3.5">
                  <div class="flex items-center gap-3">
                    <img [src]="u.avatar" [alt]="u.name" class="w-9 h-9 rounded-xl object-cover border border-slate-200" width="36" height="36" loading="lazy">
                    <div>
                      <span class="font-black text-slate-900 block text-xs">{{ u.name }}</span>
                      <span class="text-[10px] text-slate-400 font-mono">ID: {{ u.id }}</span>
                    </div>
                  </div>
                </td>
                <td class="p-3.5 font-mono text-xs text-slate-600 dir-ltr text-right">{{ u.email }}</td>
                <td class="p-3.5">
                  <span [ngClass]="{
                    'bg-indigo-50 text-indigo-700 border-indigo-100': u.role === 'teacher',
                    'bg-emerald-50 text-emerald-700 border-emerald-100': u.role === 'student',
                    'bg-amber-50 text-amber-700 border-amber-100': u.role === 'parent',
                    'bg-purple-50 text-purple-700 border-purple-100': u.role === 'admin'
                  }" class="px-2.5 py-1 rounded-lg text-[10px] font-black border">
                    {{ getRoleBadge(u.role) }}
                  </span>
                </td>
                <td class="p-3.5 font-bold text-slate-600">{{ u.phone || 'غير محدد' }}</td>
                <td class="p-3.5 text-slate-400">{{ u.created_at || 'مؤخراً' }}</td>
                <td class="p-3.5 text-center">
                  <div class="flex items-center justify-center gap-1.5">
                    <button (click)="chatWithUser(u)" class="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-[11px] font-black transition-colors cursor-pointer" title="شات">💬 محادثة</button>
                    <button (click)="openEditUserModal(u)" class="px-2.5 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-[11px] font-black transition-colors cursor-pointer" title="تعديل">✏️ تعديل</button>
                    <button (click)="deleteUser(u)" class="px-2.5 py-1 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg text-[11px] font-black transition-colors cursor-pointer" title="حذف">🗑️ حذف</button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="paginatedUsers().length === 0">
                <td colspan="6" class="p-8 text-center text-slate-400 font-bold">لا يوجد مستخدمون مطابقون لفلاتر البحث.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Users Pagination Bar (10 rows per page) -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs">
          <span class="text-slate-500 font-medium">
            عرض {{ usersStartIndex() }} إلى {{ usersEndIndex() }} من إجمالي {{ filteredUsersList().length }} مستخدم
          </span>
          <div class="flex items-center gap-2">
            <button [disabled]="usersPage() === 1" (click)="usersPage.set(usersPage() - 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">
              السابق
            </button>
            <span class="px-3 py-1.5 bg-purple-50 text-purple-950 rounded-lg font-black border border-purple-200">
              {{ usersPage() }} / {{ totalUsersPages() || 1 }}
            </span>
            <button [disabled]="usersPage() >= totalUsersPages()" (click)="usersPage.set(usersPage() + 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">
              التالي
            </button>
          </div>
        </div>

      </div>

      <!-- ================= TAB 3: TEACHERS & VERIFICATION PAGE (WITH PAGINATION) ================= -->
      <div *ngIf="activeTab() === 'teachers'" class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 class="text-lg font-black text-slate-900">إدارة وتوثيق بروفايلات المعلمين</h3>
            <p class="text-xs text-slate-500 mt-1">منح شارة المعلم الموثق، تصفح البروفايل الكامل، وبدء محادثة مباشرة.</p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <select [ngModel]="teacherVerificationFilter()" (ngModelChange)="teacherVerificationFilter.set($event); teachersPage.set(1)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-purple-500">
              <option value="all">جميع حالات التوثيق</option>
              <option value="verified">الموثقون فقط ✓</option>
              <option value="unverified">غير الموثقين</option>
            </select>

            <select [ngModel]="teacherSubjectFilter()" (ngModelChange)="teacherSubjectFilter.set($event); teachersPage.set(1)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-purple-500">
              <option value="all">جميع التخصصات</option>
              <option *ngFor="let s of allSubjectsList()" [value]="s">{{ s }}</option>
            </select>

            <input [ngModel]="searchTeacherQuery()" (ngModelChange)="searchTeacherQuery.set($event); teachersPage.set(1)" placeholder="بحث باسم المعلم، التخصص، المؤهل، السعر..." class="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 w-60 focus:ring-2 focus:ring-purple-500">
          </div>
        </div>

        <!-- Teachers Table -->
        <div class="overflow-x-auto rounded-xl border border-slate-200/80">
          <table class="w-full text-xs text-right text-slate-700">
            <thead class="bg-slate-50 text-slate-900 font-bold border-b border-slate-200">
              <tr>
                <th class="p-3.5 whitespace-nowrap">المعلم</th>
                <th class="p-3.5 whitespace-nowrap">التخصصات والدرجة</th>
                <th class="p-3.5 whitespace-nowrap">سعر الحصة</th>
                <th class="p-3.5 whitespace-nowrap">التقييم</th>
                <th class="p-3.5 whitespace-nowrap">التوثيق</th>
                <th class="p-3.5 text-center whitespace-nowrap">الإجراءات</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngFor="let t of paginatedTeachers()" class="hover:bg-slate-50/80 transition-colors">
                <td class="p-3.5">
                  <div class="flex items-center gap-3">
                    <img [src]="t.avatar" [alt]="t.name" class="w-10 h-10 rounded-xl object-cover border border-slate-200 cursor-pointer" (click)="goToTeacherProfile(t.id)" width="40" height="40" loading="lazy">
                    <div>
                      <span (click)="goToTeacherProfile(t.id)" class="font-black text-slate-900 block text-xs cursor-pointer hover:text-indigo-600 transition-colors">{{ t.name }}</span>
                      <span class="text-[10px] text-slate-400 font-medium">{{ t.location }}</span>
                    </div>
                  </div>
                </td>
                <td class="p-3.5">
                  <span class="font-bold text-slate-800 block text-xs mb-0.5">{{ t.subjects.join(', ') }}</span>
                  <span class="text-[10px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">{{ t.education }}</span>
                </td>
                <td class="p-3.5 font-black text-indigo-600 text-xs">{{ t.hourlyRate }} ج.م</td>
                <td class="p-3.5">
                  <app-star-rating [rating]="t.rating" [readonly]="true" [showValue]="true"></app-star-rating>
                </td>
                <td class="p-3.5">
                  <span *ngIf="t.isVerified" class="px-2.5 py-1 rounded-lg text-[10px] font-black bg-indigo-50 text-indigo-700 border border-indigo-100">✓ موثق</span>
                  <span *ngIf="!t.isVerified" class="px-2.5 py-1 rounded-lg text-[10px] font-black bg-slate-100 text-slate-500 border border-slate-200">غير موثق</span>
                </td>
                <td class="p-3.5 text-center">
                  <div class="flex items-center justify-center gap-1.5">
                    <button (click)="goToTeacherProfile(t.id)" class="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer">البروفايل 👤</button>
                    <button (click)="chatWithTeacher(t)" class="px-2.5 py-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg text-[11px] font-black transition-colors cursor-pointer">محادثة 💬</button>
                    <button (click)="toggleVerification(t.id)" 
                      [class.bg-indigo-600]="!t.isVerified" [class.bg-rose-500]="t.isVerified"
                      class="px-2.5 py-1 text-white rounded-lg text-[11px] font-bold transition-colors cursor-pointer">
                      {{ t.isVerified ? 'إلغاء التوثيق' : 'توثيق 🛡️' }}
                    </button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="paginatedTeachers().length === 0">
                <td colspan="6" class="p-8 text-center text-slate-400 font-bold">لا يوجد معلمون مطابقون للفلاتر.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Teachers Pagination Bar -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs">
          <span class="text-slate-500 font-medium">
            عرض {{ teachersStartIndex() }} إلى {{ teachersEndIndex() }} من إجمالي {{ filteredTeachersList().length }} معلم
          </span>
          <div class="flex items-center gap-2">
            <button [disabled]="teachersPage() === 1" (click)="teachersPage.set(teachersPage() - 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">السابق</button>
            <span class="px-3 py-1.5 bg-purple-50 text-purple-950 rounded-lg font-black border border-purple-200">{{ teachersPage() }} / {{ totalTeachersPages() || 1 }}</span>
            <button [disabled]="teachersPage() >= totalTeachersPages()" (click)="teachersPage.set(teachersPage() + 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">التالي</button>
          </div>
        </div>

      </div>

      <!-- ================= TAB 4: TUTORING SESSIONS PAGE (WITH PAGINATION) ================= -->
      <div *ngIf="activeTab() === 'sessions'" class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 class="text-lg font-black text-slate-900">إدارة حجوزات ورسومات الجلسات</h3>
            <p class="text-xs text-slate-500 mt-1">متابعة مواعيد الحصص المجدولة، حالات الدفع، وروابط الاجتماعات المباشرة.</p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <select [ngModel]="sessionStatusFilter()" (ngModelChange)="sessionStatusFilter.set($event); sessionsPage.set(1)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-purple-500">
              <option value="all">جميع الحالات</option>
              <option value="awaiting_payment">بانتظار السداد</option>
              <option value="confirmed">مؤكدة</option>
              <option value="completed">مكتملة</option>
            </select>

            <input [ngModel]="searchSessionQuery()" (ngModelChange)="searchSessionQuery.set($event); sessionsPage.set(1)" placeholder="بحث برقم الحصة، الطالب، المعلم، المادة..." class="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 w-64 focus:ring-2 focus:ring-purple-500">
          </div>
        </div>

        <!-- Sessions Table -->
        <div class="overflow-x-auto rounded-xl border border-slate-200/80">
          <table class="w-full text-xs text-right text-slate-700">
            <thead class="bg-slate-50 text-slate-900 font-bold border-b border-slate-200">
              <tr>
                <th class="p-3.5 whitespace-nowrap">رقم الحصة</th>
                <th class="p-3.5 whitespace-nowrap">الطالب</th>
                <th class="p-3.5 whitespace-nowrap">المعلم</th>
                <th class="p-3.5 whitespace-nowrap">المادة والموعد</th>
                <th class="p-3.5 whitespace-nowrap">المبلغ</th>
                <th class="p-3.5 whitespace-nowrap">الحالة</th>
                <th class="p-3.5 text-center whitespace-nowrap">رابط الاجتماع</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              <tr *ngFor="let s of paginatedSessions()" class="hover:bg-slate-50/80 transition-colors">
                <td class="p-3.5 font-mono text-xs text-slate-400 font-bold">#{{ s.id }}</td>
                <td class="p-3.5 font-black text-slate-900">{{ s.studentName }}</td>
                <td class="p-3.5 font-bold text-indigo-700">{{ s.teacherName }}</td>
                <td class="p-3.5">
                  <span class="font-bold text-slate-800 block">{{ s.subject }}</span>
                  <span class="text-[10px] text-slate-400 dir-ltr text-right block">{{ s.scheduledAt }}</span>
                </td>
                <td class="p-3.5 font-black text-emerald-600">{{ s.price }} ج.م</td>
                <td class="p-3.5">
                  <span [ngClass]="{
                    'bg-amber-50 text-amber-700 border-amber-200': s.status === 'awaiting_payment',
                    'bg-emerald-50 text-emerald-700 border-emerald-200': s.status === 'confirmed',
                    'bg-indigo-50 text-indigo-700 border-indigo-200': s.status === 'completed'
                  }" class="px-2.5 py-1 rounded-lg text-[10px] font-black border">
                    {{ s.status === 'awaiting_payment' ? 'بانتظار السداد' : (s.status === 'confirmed' ? 'مؤكدة' : 'مكتملة') }}
                  </span>
                </td>
                <td class="p-3.5 text-center">
                  <a [href]="s.meetingUrl" target="_blank" class="px-3 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg text-[10px] font-black transition-colors inline-block">
                    🔗 فتح الاجتماع
                  </a>
                </td>
              </tr>
              <tr *ngIf="paginatedSessions().length === 0">
                <td colspan="7" class="p-8 text-center text-slate-400 font-bold">لا توجد جلسات مسجلة بهذه الفلاتر.</td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Sessions Pagination Bar -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs">
          <span class="text-slate-500 font-medium">
            عرض {{ sessionsStartIndex() }} إلى {{ sessionsEndIndex() }} من إجمالي {{ filteredSessionsList().length }} حصة
          </span>
          <div class="flex items-center gap-2">
            <button [disabled]="sessionsPage() === 1" (click)="sessionsPage.set(sessionsPage() - 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">السابق</button>
            <span class="px-3 py-1.5 bg-purple-50 text-purple-950 rounded-lg font-black border border-purple-200">{{ sessionsPage() }} / {{ totalSessionsPages() || 1 }}</span>
            <button [disabled]="sessionsPage() >= totalSessionsPages()" (click)="sessionsPage.set(sessionsPage() + 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">التالي</button>
          </div>
        </div>

      </div>

      <!-- ================= TAB 5: POSTS & REQUESTS PAGE (WITH PAGINATION) ================= -->
      <div *ngIf="activeTab() === 'posts'" class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 class="text-lg font-black text-slate-900">إدارة المنشورات وطلبات الدروس</h3>
            <p class="text-xs text-slate-500 mt-1">متابعة طلبات الدروس المشورة في المجتمع والعروض المقدم عليها.</p>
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

      <!-- ================= TAB 6: PROMOTIONAL ADS PAGE (WITH PAGINATION) ================= -->
      <div *ngIf="activeTab() === 'ads'" class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h3 class="text-lg font-black text-slate-900">إدارة الإعلانات الترويجية والبانرات</h3>
            <p class="text-xs text-slate-500 mt-1">إنشاء بانرات ترويجية وتفعيلها للظهور في الصفحة الرئيسية للمستخدمين.</p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <select [ngModel]="adStatusFilter()" (ngModelChange)="adStatusFilter.set($event); adsPage.set(1)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-purple-500">
              <option value="all">جميع الإعلانات</option>
              <option value="active">النشطة فقط ✓</option>
              <option value="inactive">غير النشطة</option>
            </select>

            <input [ngModel]="searchAdQuery()" (ngModelChange)="searchAdQuery.set($event); adsPage.set(1)" placeholder="بحث بعنوان الإعلان أو الرابط..." class="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 w-56 focus:ring-2 focus:ring-purple-500">

            <button (click)="openAddAdModal()" class="px-4 py-2 bg-purple-950 hover:bg-purple-900 text-white rounded-xl text-xs font-black shadow-sm transition-all cursor-pointer">
              + إضافة إعلان جديد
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
            عرض {{ adsStartIndex() }} إلى {{ adsEndIndex() }} من إجمالي {{ allAds().length }} إعلان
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
export class AdminDashboardComponent implements OnInit {
  authService = inject(AuthService);
  teacherService = inject(TeacherService);
  adService = inject(AdvertisementService);
  sessionService = inject(SessionService);
  postService = inject(PostService);
  http = inject(HttpClient);
  router = inject(Router);

  private apiUrl = environment.apiUrl || 'http://localhost:8000/api';

  // Navigation tab state
  activeTab = signal<'overview' | 'users' | 'teachers' | 'sessions' | 'posts' | 'ads'>('overview');

  // Users signals & state
  usersList = signal<AdminUser[]>([]);
  searchUserQuery = signal<string>('');
  selectedRoleFilter = signal<string>('all');
  usersPage = signal<number>(1);
  pageSize = 10;

  // Teachers state & pagination
  searchTeacherQuery = signal<string>('');
  teacherVerificationFilter = signal<string>('all');
  teacherSubjectFilter = signal<string>('all');
  teachersPage = signal<number>(1);

  // Sessions state & pagination
  searchSessionQuery = signal<string>('');
  sessionStatusFilter = signal<string>('all');
  sessionsPage = signal<number>(1);

  // Posts state & pagination
  searchPostQuery = signal<string>('');
  postTypeFilter = signal<string>('all');
  postsPage = signal<number>(1);

  // Ads pagination & filtering
  searchAdQuery = signal<string>('');
  adStatusFilter = signal<string>('all');
  adsPage = signal<number>(1);

  ngOnInit() {
    this.syncTabFromUrl();
    this.fetchUsers();
    this.postService.fetchPosts().subscribe();
  }

  syncTabFromUrl() {
    const url = this.router.url;
    if (url.includes('/admin/users')) this.activeTab.set('users');
    else if (url.includes('/admin/teachers')) this.activeTab.set('teachers');
    else if (url.includes('/admin/sessions')) this.activeTab.set('sessions');
    else if (url.includes('/admin/posts')) this.activeTab.set('posts');
    else if (url.includes('/admin/ads')) this.activeTab.set('ads');
    else this.activeTab.set('overview');
  }

  switchTab(tab: 'overview' | 'users' | 'teachers' | 'sessions' | 'posts' | 'ads') {
    this.activeTab.set(tab);
    const routes: Record<string, string> = {
      overview: '/admin/dashboard',
      users: '/admin/users',
      teachers: '/admin/teachers',
      sessions: '/admin/sessions',
      posts: '/admin/posts',
      ads: '/admin/ads'
    };
    if (routes[tab]) {
      this.router.navigateByUrl(routes[tab]);
    }
  }

  fetchUsers() {
    this.http.get<any>(`${this.apiUrl}/admin/users`).subscribe({
      next: (res) => {
        if (res?.success && Array.isArray(res.data)) {
          this.usersList.set(res.data);
        }
      },
      error: (err) => console.error('Error fetching admin users:', err)
    });
  }

  // Filtered Lists & Paginated Computeds
  filteredUsersList = computed(() => {
    const query = this.searchUserQuery().trim().toLowerCase();
    const roleFilter = this.selectedRoleFilter();
    let list = this.usersList();

    if (roleFilter !== 'all') {
      list = list.filter(u => u.role === roleFilter);
    }

    if (query) {
      list = list.filter(u =>
        u.name.toLowerCase().includes(query) ||
        u.email.toLowerCase().includes(query) ||
        String(u.id).toLowerCase().includes(query) ||
        (u.phone && u.phone.includes(query)) ||
        (u.created_at && u.created_at.includes(query))
      );
    }

    return list;
  });

  paginatedUsers = computed(() => {
    const list = this.filteredUsersList();
    const start = (this.usersPage() - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  });

  totalUsersPages = computed(() => Math.ceil(this.filteredUsersList().length / this.pageSize));
  usersStartIndex = computed(() => (this.filteredUsersList().length === 0 ? 0 : (this.usersPage() - 1) * this.pageSize + 1));
  usersEndIndex = computed(() => Math.min(this.usersPage() * this.pageSize, this.filteredUsersList().length));

  // Teachers Filtering & Pagination
  allTeachers = computed(() => {
    const list = this.teacherService.getTeachers();
    return Array.isArray(list) ? list : [];
  });

  allSubjectsList = computed(() => {
    const set = new Set<string>();
    this.allTeachers().forEach(t => {
      if (Array.isArray(t.subjects)) {
        t.subjects.forEach(s => set.add(s));
      }
    });
    return Array.from(set);
  });

  filteredTeachersList = computed(() => {
    const query = this.searchTeacherQuery().trim().toLowerCase();
    const verifyFilter = this.teacherVerificationFilter();
    const subjectFilter = this.teacherSubjectFilter();
    let list = this.allTeachers();

    if (verifyFilter === 'verified') {
      list = list.filter(t => t.isVerified);
    } else if (verifyFilter === 'unverified') {
      list = list.filter(t => !t.isVerified);
    }

    if (subjectFilter !== 'all') {
      list = list.filter(t => t.subjects && t.subjects.includes(subjectFilter));
    }

    if (query) {
      list = list.filter(t =>
        t.name.toLowerCase().includes(query) ||
        String(t.id).toLowerCase().includes(query) ||
        (t.education && t.education.toLowerCase().includes(query)) ||
        (t.location && t.location.toLowerCase().includes(query)) ||
        (t.hourlyRate && String(t.hourlyRate).includes(query)) ||
        t.subjects.some(s => s.toLowerCase().includes(query))
      );
    }

    return list;
  });

  paginatedTeachers = computed(() => {
    const list = this.filteredTeachersList();
    const start = (this.teachersPage() - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  });

  totalTeachersPages = computed(() => Math.ceil(this.filteredTeachersList().length / this.pageSize));
  teachersStartIndex = computed(() => (this.filteredTeachersList().length === 0 ? 0 : (this.teachersPage() - 1) * this.pageSize + 1));
  teachersEndIndex = computed(() => Math.min(this.teachersPage() * this.pageSize, this.filteredTeachersList().length));

  // Sessions Filtering & Pagination
  allSessions = computed(() => {
    const list = this.sessionService.getSessions();
    return Array.isArray(list) ? list : [];
  });

  filteredSessionsList = computed(() => {
    const status = this.sessionStatusFilter();
    const query = this.searchSessionQuery().trim().toLowerCase();
    let list = this.allSessions();

    if (status !== 'all') {
      list = list.filter(s => s.status === status);
    }

    if (query) {
      list = list.filter(s =>
        String(s.id).toLowerCase().includes(query) ||
        (s.studentName && s.studentName.toLowerCase().includes(query)) ||
        (s.teacherName && s.teacherName.toLowerCase().includes(query)) ||
        (s.subject && s.subject.toLowerCase().includes(query)) ||
        (s.scheduledAt && s.scheduledAt.toLowerCase().includes(query)) ||
        (s.price && String(s.price).includes(query))
      );
    }

    return list;
  });

  paginatedSessions = computed(() => {
    const list = this.filteredSessionsList();
    const start = (this.sessionsPage() - 1) * this.pageSize;
    return list.slice(start, start + this.pageSize);
  });

  totalSessionsPages = computed(() => Math.ceil(this.filteredSessionsList().length / this.pageSize));
  sessionsStartIndex = computed(() => (this.filteredSessionsList().length === 0 ? 0 : (this.sessionsPage() - 1) * this.pageSize + 1));
  sessionsEndIndex = computed(() => Math.min(this.sessionsPage() * this.pageSize, this.filteredSessionsList().length));

  // Posts Filtering & Pagination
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

  // Ads Pagination & Filtering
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

  verifiedTeachersCount = computed(() => this.allTeachers().filter(t => t.isVerified).length);
  totalSessionsCount = computed(() => this.allSessions().length);

  getRoleBadge(role: string): string {
    switch (role) {
      case 'teacher': return 'معلم 👨‍🏫';
      case 'student': return 'طالب 🎓';
      case 'parent': return 'ولي أمر 👨‍👩‍👧';
      case 'admin': return 'أدمن 👑';
      default: return role;
    }
  }

  goToTeacherProfile(teacherId: string | number) {
    if (!teacherId) return;
    const cleanId = String(teacherId).replace('usr_teacher_', '').replace('t_', '');
    this.router.navigate(['/teachers', cleanId]);
  }

  chatWithUser(user: AdminUser) {
    this.router.navigate(['/admin/messages'], { queryParams: { partnerId: user.id } });
  }

  chatWithTeacher(teacher: any) {
    this.router.navigate(['/admin/messages'], { queryParams: { partnerId: teacher.id } });
  }

  openAddUserModal() {
    Swal.fire({
      title: 'إضافة مستخدم جديد للنظام',
      html: `
        <div class="space-y-3 font-cairo text-right dir-rtl">
          <div>
            <label class="text-xs font-bold text-slate-700 block mb-1">الاسم الكامل *</label>
            <input id="swal-user-name" class="swal2-input font-cairo m-0 w-full" placeholder="مثال: أحمد محمود">
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700 block mb-1">البريد الإلكتروني *</label>
            <input id="swal-user-email" type="email" class="swal2-input font-cairo m-0 w-full" placeholder="user@example.com">
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700 block mb-1">كلمة المرور *</label>
            <input id="swal-user-password" type="password" class="swal2-input font-cairo m-0 w-full" placeholder="******">
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700 block mb-1">الرتبة / الدور (Role) *</label>
            <select id="swal-user-role" class="swal2-select font-cairo m-0 w-full">
              <option value="student">طالب (Student)</option>
              <option value="teacher">معلم (Teacher)</option>
              <option value="parent">ولي أمر (Parent)</option>
              <option value="admin">مسؤول نظام (Admin)</option>
            </select>
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700 block mb-1">رقم الهاتف</label>
            <input id="swal-user-phone" class="swal2-input font-cairo m-0 w-full" placeholder="01012345678">
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'إضافة المستخدم الآن',
      cancelButtonText: 'إلغاء',
      confirmButtonColor: '#4c007e',
      preConfirm: () => {
        const name = (document.getElementById('swal-user-name') as HTMLInputElement).value;
        const email = (document.getElementById('swal-user-email') as HTMLInputElement).value;
        const password = (document.getElementById('swal-user-password') as HTMLInputElement).value;
        const role = (document.getElementById('swal-user-role') as HTMLSelectElement).value;
        const phone = (document.getElementById('swal-user-phone') as HTMLInputElement).value;

        if (!name || !email || !password) {
          Swal.showValidationMessage('يرجى ملء كافة الحقول المطلوبة (الاسم، البريد، كلمة المرور)');
          return false;
        }
        return { name, email, password, role, phone };
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.http.post<any>(`${this.apiUrl}/admin/users`, result.value).subscribe({
          next: (res) => {
            if (res.success) {
              Swal.fire('تمت الإضافة بنجاح!', 'تم إدراج المستخدم الجديد في قاعدة البيانات.', 'success');
              this.fetchUsers();
            }
          },
          error: (err) => {
            Swal.fire('حدث خطأ', err.error?.message || 'تعذر إضافة المستخدم حالياً', 'error');
          }
        });
      }
    });
  }

  openEditUserModal(user: AdminUser) {
    Swal.fire({
      title: `تعديل المستخدم: ${user.name}`,
      html: `
        <div class="space-y-3 font-cairo text-right dir-rtl">
          <div>
            <label class="text-xs font-bold text-slate-700 block mb-1">الاسم الكامل *</label>
            <input id="swal-edit-name" value="${user.name}" class="swal2-input font-cairo m-0 w-full">
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700 block mb-1">البريد الإلكتروني *</label>
            <input id="swal-edit-email" value="${user.email}" type="email" class="swal2-input font-cairo m-0 w-full">
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700 block mb-1">كلمة المرور الجديدة (اختياري)</label>
            <input id="swal-edit-password" type="password" class="swal2-input font-cairo m-0 w-full" placeholder="اتركه فارغاً لعدم التغيير">
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700 block mb-1">الرتبة / الدور (Role) *</label>
            <select id="swal-edit-role" class="swal2-select font-cairo m-0 w-full">
              <option value="student" ${user.role === 'student' ? 'selected' : ''}>طالب (Student)</option>
              <option value="teacher" ${user.role === 'teacher' ? 'selected' : ''}>معلم (Teacher)</option>
              <option value="parent" ${user.role === 'parent' ? 'selected' : ''}>ولي أمر (Parent)</option>
              <option value="admin" ${user.role === 'admin' ? 'selected' : ''}>مسؤول نظام (Admin)</option>
            </select>
          </div>
          <div>
            <label class="text-xs font-bold text-slate-700 block mb-1">رقم الهاتف</label>
            <input id="swal-edit-phone" value="${user.phone || ''}" class="swal2-input font-cairo m-0 w-full">
          </div>
        </div>
      `,
      focusConfirm: false,
      showCancelButton: true,
      confirmButtonText: 'حفظ التعديلات',
      cancelButtonText: 'إلغاء',
      confirmButtonColor: '#4f46e5',
      preConfirm: () => {
        const name = (document.getElementById('swal-edit-name') as HTMLInputElement).value;
        const email = (document.getElementById('swal-edit-email') as HTMLInputElement).value;
        const password = (document.getElementById('swal-edit-password') as HTMLInputElement).value;
        const role = (document.getElementById('swal-edit-role') as HTMLSelectElement).value;
        const phone = (document.getElementById('swal-edit-phone') as HTMLInputElement).value;

        if (!name || !email) {
          Swal.showValidationMessage('يرجى كتابة الاسم والبريد الإلكتروني');
          return false;
        }
        return { name, email, password: password || undefined, role, phone };
      }
    }).then((result) => {
      if (result.isConfirmed && result.value) {
        this.http.put<any>(`${this.apiUrl}/admin/users/${user.id}`, result.value).subscribe({
          next: (res) => {
            if (res.success) {
              Swal.fire('تم الحفظ!', 'تم تحديث بيانات المستخدم بنجاح.', 'success');
              this.fetchUsers();
            }
          },
          error: (err) => {
            Swal.fire('حدث خطأ', err.error?.message || 'تعذر تعديل المستخدم', 'error');
          }
        });
      }
    });
  }

  deleteUser(user: AdminUser) {
    Swal.fire({
      title: `حذف المستخدم ${user.name}؟`,
      text: 'لن تتمكن من استعادة هذا الحساب بعد الحذف.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'نعم، احذفه فوراً',
      cancelButtonText: 'إلغاء',
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b'
    }).then((result) => {
      if (result.isConfirmed) {
        this.http.delete<any>(`${this.apiUrl}/admin/users/${user.id}`).subscribe({
          next: (res) => {
            if (res.success) {
              Swal.fire('تم الحذف!', 'تم إزالة المستخدم بنجاح من النظام.', 'success');
              this.fetchUsers();
            }
          },
          error: (err) => {
            Swal.fire('حدث خطأ', err.error?.message || 'تعذر حذف المستخدم', 'error');
          }
        });
      }
    });
  }

  toggleVerification(teacherId: string) {
    this.teacherService.toggleVerification(teacherId);
    Swal.fire({
      icon: 'success',
      title: 'تم تحديث حالة التوثيق بنجاح!',
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 2000
    });
  }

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

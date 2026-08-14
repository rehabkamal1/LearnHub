import { Component, inject, computed, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../../../../core/services/auth.service';
import { environment } from '../../../../../environments/environment';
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
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  template: `
    <div class="space-y-6 font-cairo text-right" dir="rtl">
      
      <!-- PAGE SUB-NAVIGATION BAR -->
      <div class="bg-white rounded-2xl p-2 border border-slate-200/80 shadow-sm flex items-center gap-1.5 overflow-x-auto no-scrollbar">
        <a routerLink="/admin/dashboard" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📊 الإحصائيات العامة</span>
        </a>
        <a routerLink="/admin/users" routerLinkActive="bg-purple-950 text-white shadow-sm" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>👥 المستخدمون</span>
          <span class="px-2 py-0.5 rounded-full text-[10px] bg-slate-100 text-slate-700">{{ usersList().length }}</span>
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
        <a routerLink="/admin/ads" class="px-4 py-2.5 rounded-xl text-xs font-black text-slate-600 hover:bg-slate-100 transition-all flex items-center gap-2 whitespace-nowrap">
          <span>📢 الإعلانات</span>
        </a>
      </div>

      <!-- USERS MANAGEMENT PANEL -->
      <div class="bg-white rounded-2xl p-6 border border-slate-200/80 shadow-sm space-y-6">
        
        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
          <div>
            <h1 class="text-xl font-black text-slate-900">إدارة مستخدمي المنصة (صفحة مستقلة)</h1>
            <p class="text-xs text-slate-500 mt-1">تصفح كافة المستخدمين، فلترة حسب الرتب، التعديل، إضافة حسابات، ومحاسبة فورية.</p>
          </div>

          <div class="flex flex-wrap items-center gap-3">
            <select [ngModel]="selectedRoleFilter()" (ngModelChange)="selectedRoleFilter.set($event); usersPage.set(1)" class="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800">
              <option value="all">جميع الرتب</option>
              <option value="student">طلاب (Students)</option>
              <option value="teacher">معلمون (Teachers)</option>
              <option value="parent">أولياء أمور (Parents)</option>
              <option value="admin">مسؤولو النظام (Admins)</option>
            </select>

            <input [ngModel]="searchUserQuery()" (ngModelChange)="searchUserQuery.set($event); usersPage.set(1)" placeholder="بحث باسم المستخدم أو البريد..." class="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 w-52 focus:ring-2 focus:ring-purple-500">
            
            <button (click)="openAddUserModal()" class="px-4 py-2 bg-purple-950 hover:bg-purple-900 text-white rounded-xl text-xs font-black shadow-sm transition-all cursor-pointer">
              + إضافة مستخدم جديد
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
                <th class="p-3.5 whitespace-nowrap">تاريخ التسجيل</th>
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

        <!-- Pagination Bar (10 rows per page) -->
        <div class="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2 border-t border-slate-100 text-xs">
          <span class="text-slate-500 font-medium">
            عرض {{ usersStartIndex() }} إلى {{ usersEndIndex() }} من إجمالي {{ filteredUsersList().length }} مستخدم
          </span>
          <div class="flex items-center gap-2">
            <button [disabled]="usersPage() === 1" (click)="usersPage.set(usersPage() - 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">السابق</button>
            <span class="px-3 py-1.5 bg-purple-50 text-purple-950 rounded-lg font-black border border-purple-200">{{ usersPage() }} / {{ totalUsersPages() || 1 }}</span>
            <button [disabled]="usersPage() >= totalUsersPages()" (click)="usersPage.set(usersPage() + 1)" class="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 rounded-lg font-bold transition-all cursor-pointer">التالي</button>
          </div>
        </div>

      </div>

    </div>
  `
})
export class AdminUsersComponent implements OnInit {
  authService = inject(AuthService);
  http = inject(HttpClient);
  router = inject(Router);

  private apiUrl = environment.apiUrl || 'http://localhost:8000/api';

  usersList = signal<AdminUser[]>([]);
  searchUserQuery = signal<string>('');
  selectedRoleFilter = signal<string>('all');
  usersPage = signal<number>(1);
  pageSize = 10;

  ngOnInit() {
    this.fetchUsers();
  }

  fetchUsers() {
    this.http.get<any>(`${this.apiUrl}/admin/users`).subscribe({
      next: (res) => {
        if (res?.success && Array.isArray(res.data)) {
          this.usersList.set(res.data);
        }
      }
    });
  }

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

  getRoleBadge(role: string): string {
    switch (role) {
      case 'teacher': return 'معلم 👨‍🏫';
      case 'student': return 'طالب 🎓';
      case 'parent': return 'ولي أمر 👨‍👩‍👧';
      case 'admin': return 'أدمن 👑';
      default: return role;
    }
  }

  chatWithUser(user: AdminUser) {
    this.router.navigate(['/admin/messages'], { queryParams: { partnerId: user.id } });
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
}

import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TeacherService } from '../../../core/services/teacher.service';
import { AuthService } from '../../../core/services/auth.service';
import { TeacherProfile } from '../../../core/models/teacher.model';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-teacher-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="max-w-4xl mx-auto space-y-8 py-4 font-cairo" dir="rtl">
      
      <!-- HERO PROFILE HEADER -->
      <div class="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-900 via-indigo-950 to-purple-950 text-white p-8 md:p-10 shadow-2xl border border-white/10">
        <div class="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-right">
          <div class="flex flex-col md:flex-row items-center gap-6">
            <div class="relative">
              <img [src]="profileAvatar" [alt]="profileName" class="w-24 h-24 rounded-3xl object-cover border-4 border-white/20 shadow-xl">
              <span *ngIf="profile?.isVerified" class="absolute -bottom-2 -right-2 bg-indigo-600 text-white text-xs p-1.5 rounded-full shadow-lg" title="معلم موثق معتمد">✓</span>
            </div>
            <div>
              <div class="flex items-center justify-center md:justify-start gap-2 mb-2">
                <span *ngIf="profile?.isVerified" class="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 rounded-full text-xs font-black">
                  🛡️ معلم موثق ومعتمد
                </span>
                <span *ngIf="!profile?.isVerified" class="px-3 py-1 bg-amber-500/20 text-amber-300 border border-amber-400/30 rounded-full text-xs font-black">
                  ⏳ توثيق الحساب قيد التحرير
                </span>
              </div>
              <h1 class="text-2xl md:text-3xl font-black">{{ profileName }}</h1>
              <p class="text-xs md:text-sm text-slate-300 mt-1">{{ profileEducation || 'مؤهل جامعي تربوي' }} • {{ profileLocation }}</p>
            </div>
          </div>

          <div class="flex flex-col gap-2 w-full md:w-auto">
            <button 
              *ngIf="!profile?.isVerified"
              (click)="requestVerification()" 
              class="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-2xl shadow-lg transition-all"
            >
              🛡️ تقديم طلب توثيق الحساب
            </button>
            <span *ngIf="profile?.isVerified" class="px-6 py-3 bg-white/10 text-indigo-300 font-black text-xs rounded-2xl border border-white/10 text-center">
              ✅ حسابك موثق رسمياً
            </span>
          </div>
        </div>
      </div>

      <!-- MAIN FORM -->
      <form (ngSubmit)="saveProfile()" class="space-y-6">
        
        <!-- PERSONAL & ACADEMIC INFO -->
        <div class="bg-white rounded-3xl border border-slate-200 p-6 md:p-8 space-y-6 shadow-sm">
          <h2 class="text-base font-black text-slate-900 border-b border-slate-100 pb-3 flex items-center gap-2">
            <span>👤</span> المعلومات الشخصية والأكاديمية
          </h2>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label class="block text-xs font-bold text-slate-700 mb-2">اسم المعلم الكامل *</label>
              <input 
                type="text" 
                [(ngModel)]="profileName" 
                name="name" 
                required
                class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-2">المؤهل العلمي / الشهادة *</label>
              <input 
                type="text" 
                [(ngModel)]="profileEducation" 
                name="education" 
                placeholder="مثال: بكالوريوس تربية قسم رياضيات"
                class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-2">الموقع / المحافظة *</label>
              <input 
                type="text" 
                [(ngModel)]="profileLocation" 
                name="location" 
                placeholder="مثال: القاهرة، مصر"
                class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
            </div>

            <div>
              <label class="block text-xs font-bold text-slate-700 mb-2">سنوات الخبرة *</label>
              <input 
                type="number" 
                [(ngModel)]="profileExperience" 
                name="experience" 
                min="1" max="40"
                class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
              >
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">المواد التخصصية (مفصولة بفواصل) *</label>
            <input 
              type="text" 
              [(ngModel)]="subjectsString" 
              name="subjects" 
              placeholder="مثال: الرياضيات، الفيزياء، الإحصاء"
              class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none"
            >
          </div>

          <div>
            <label class="block text-xs font-bold text-slate-700 mb-2">نبذة تعريفية سريعة عنك (Bio) *</label>
            <textarea 
              [(ngModel)]="profileBio" 
              name="bio"
              rows="4"
              placeholder="اكتب نبذة تعريفية مميزة تشرح خبرتك وطريقتك في التدريس للطلاب..."
              class="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            ></textarea>
          </div>
        </div>

        <!-- SAVE BUTTON -->
        <div class="flex items-center justify-between bg-white rounded-3xl p-6 border border-slate-200 shadow-sm">
          <div>
            <h4 class="text-sm font-bold text-slate-900">حفظ تحديثات البروفايل</h4>
            <p class="text-xs text-slate-500 mt-0.5">تظهر التحديثات فوراً للطلاب وفي قاعدة البيانات.</p>
          </div>

          <button 
            type="submit" 
            [disabled]="isSaving"
            class="px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs rounded-2xl shadow-lg shadow-indigo-200 transition-all"
          >
            <span *ngIf="!isSaving">حفظ البيانات والتغيرات 💾</span>
            <span *ngIf="isSaving">جاري الحفظ... ⏳</span>
          </button>
        </div>

      </form>
    </div>
  `
})
export class TeacherProfileComponent implements OnInit {
  teacherService = inject(TeacherService);
  authService = inject(AuthService);

  profile: TeacherProfile | undefined;

  profileName: string = '';
  profileEducation: string = '';
  profileLocation: string = '';
  profileExperience: number = 5;
  profileBio: string = '';
  subjectsString: string = 'الرياضيات';
  profileAvatar: string = '';

  isSaving: boolean = false;

  ngOnInit() {
    const user = this.authService.currentUser();
    if (user) {
      this.profileName = user.name || '';
      this.profileAvatar = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(user.name) + '&background=4c007e&color=fff';

      this.teacherService.getTeacherByUserId(user.id).subscribe(profile => {
        this.profile = profile;
        if (profile) {
          if (profile.name) this.profileName = profile.name;
          if (profile.education) this.profileEducation = profile.education;
          if (profile.location) this.profileLocation = profile.location;
          if (profile.experienceYears) this.profileExperience = profile.experienceYears;
          if (profile.bio) this.profileBio = profile.bio;
          if (profile.subjects && Array.isArray(profile.subjects)) {
            this.subjectsString = profile.subjects.join('، ');
          }
          if (profile.avatar) this.profileAvatar = profile.avatar;
        }
      });
    }
  }

  saveProfile() {
    const user = this.authService.currentUser();
    if (!user) return;

    this.isSaving = true;
    const subjectsArray = this.subjectsString.split('،').map(s => s.trim()).filter(Boolean);

    const updatedProfile: Partial<TeacherProfile> = {
      id: this.profile?.id || user.id,
      userId: user.id,
      name: this.profileName,
      education: this.profileEducation,
      location: this.profileLocation,
      experienceYears: Number(this.profileExperience),
      bio: this.profileBio,
      subjects: subjectsArray.length > 0 ? subjectsArray : ['الرياضيات']
    };

    this.teacherService.updateProfile(updatedProfile as TeacherProfile).subscribe({
      next: () => {
        this.isSaving = false;
        // update local user state
        const curr = this.authService.currentUser();
        if (curr) {
          const newUser = { ...curr, name: this.profileName };
          this.authService.currentUser.set(newUser);
          localStorage.setItem('learnhub_user', JSON.stringify(newUser));
        }

        Swal.fire({
          icon: 'success',
          title: 'تم تحديث البروفايل بنجاح! 🎉',
          text: 'تم حفظ بياناتك وتحديثها مباشرة في قاعدة البيانات ورابط المعلمين.',
          confirmButtonColor: '#4c007e'
        });
      },
      error: () => {
        this.isSaving = false;
        Swal.fire({ icon: 'error', title: 'خطأ', text: 'حدث خطأ أثناء حفظ التغييرات.' });
      }
    });
  }

  requestVerification() {
    Swal.fire({
      title: 'طلب توثيق حساب معلم 🛡️',
      text: 'سيتم تقديم شهادتك ومؤهلك التعليمي لإدارة منصة إيزي ليرن لمراجعتها وتوثيق حسابك بالشارة الخضراء.',
      input: 'textarea',
      inputPlaceholder: 'أدخل تفاصيل شهاداتك أو روابط التوثيق...',
      showCancelButton: true,
      confirmButtonText: 'إرسال طلب التوثيق',
      cancelButtonText: 'إلغاء',
      confirmButtonColor: '#4c007e'
    }).then((res) => {
      if (res.isConfirmed) {
        Swal.fire({
          icon: 'success',
          title: 'تم إرسال طلب التوثيق بنجاح! 🚀',
          text: 'يقوم فريق الإدارة بمراجعة بياناتك وستظهر الشارة فور الموافقة.',
          confirmButtonColor: '#4c007e'
        });
      }
    });
  }
}

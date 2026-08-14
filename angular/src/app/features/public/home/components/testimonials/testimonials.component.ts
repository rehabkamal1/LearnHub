import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

interface Testimonial {
  id: number;
  name: string;
  avatar: string;
  grade: string;
  rating: number;
  comment: string;
  teacherName: string;
  subject: string;
}

@Component({
  selector: 'app-testimonials',
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="py-12 sm:py-16">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div class="text-center max-w-2xl mx-auto mb-10">
          <span class="text-xs font-bold text-indigo-600 uppercase font-cairo tracking-wide">تجربة الطلاب</span>
          <h2 class="text-2xl sm:text-3xl font-black text-slate-900 mt-1 font-cairo">ماذا يقول طلابنا عن LearnHub؟</h2>
          <p class="text-sm text-slate-500 font-medium mt-1">قصص نجاح واقعية لطلاب حققوا نتائج مبهرة بفضل المدرسين المعتمدين.</p>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div *ngFor="let item of testimonials" 
               class="bg-white border border-slate-200/80 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
            
            <div class="flex items-center gap-3 mb-4">
              <img [src]="item.avatar" [alt]="item.name" class="w-11 h-11 rounded-full object-cover border border-slate-100">
              <div>
                <h4 class="text-sm font-extrabold text-slate-900 font-cairo">{{ item.name }}</h4>
                <span class="text-[11px] text-slate-400 font-bold block">{{ item.grade }}</span>
              </div>
            </div>

            <div class="text-amber-500 text-xs font-bold mb-3">
              ⭐⭐⭐⭐⭐
            </div>

            <p class="text-xs text-slate-600 font-medium leading-relaxed mb-4">
              "{{ item.comment }}"
            </p>

            <div class="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400 font-bold">
              <span>المدرس: <strong class="text-slate-800">{{ item.teacherName }}</strong></span>
              <span class="px-2 py-0.5 bg-slate-100 text-slate-700 rounded-md">{{ item.subject }}</span>
            </div>

          </div>
        </div>

      </div>
    </section>
  `
})
export class TestimonialsComponent {
  testimonials: Testimonial[] = [
    {
      id: 1,
      name: 'عمر خالد',
      avatar: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&auto=format&fit=crop&q=80',
      grade: 'طالب بالثانوية العامة',
      rating: 5,
      comment: 'المنصة سهلت عليا جداً إيجاد مدرس رياضيات متخصص لمراجعة ليلة الامتحان، الأستاذ كان شرحه ممتازا ووفر عليا وقت كبير.',
      teacherName: 'د. أحمد منصور',
      subject: 'رياضيات'
    },
    {
      id: 2,
      name: 'نور ياسين',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
      grade: 'الصف الثاني الثانوي',
      rating: 5,
      comment: 'تجربة ممتازة في تعلم الانجليزي والمحادثة! الشفافية في الأسعار والمواعيد بتديك راحة نفسية من غير أي تعقيد.',
      teacherName: 'أ. سارة الكردي',
      subject: 'إنجليزية'
    },
    {
      id: 3,
      name: 'يوسف العبد',
      avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
      grade: 'الصف الأول الثانوي',
      rating: 5,
      comment: 'نزلت طلب حصة كيمياء ولقيت أكتر من 4 مدرسين يقدموا عروض اخترت الأنسب ليا وللميزانية، ممتازة جداً!',
      teacherName: 'أ. مريم الفاضل',
      subject: 'كيمياء'
    }
  ];
}

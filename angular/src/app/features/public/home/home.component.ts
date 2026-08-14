import { Component, ChangeDetectionStrategy, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TeacherService } from '../../../core/services/teacher.service';
import { AdvertisementService } from '../../../core/services/advertisement.service';
import { Teacher, Advertisement } from './models/home.models';

// Import 11 single-responsibility subcomponents for Modern Home Page
import { HeroSectionComponent } from './components/hero-section/hero-section.component';
import { HeroSearchComponent } from './components/hero-search/hero-search.component';
import { SubjectsSectionComponent } from './components/subjects-section/subjects-section.component';
import { HowItWorksComponent } from './components/how-it-works/how-it-works.component';
import { FeaturedTeachersComponent } from './components/featured-teachers/featured-teachers.component';
import { StudentRequestComponent } from './components/student-request/student-request.component';
import { AdvertisementBannerComponent } from './components/advertisement-banner/advertisement-banner.component';
import { FinalCtaComponent } from './components/final-cta/final-cta.component';
import { BrandPartnersComponent } from './components/brand-partners/brand-partners.component';
import { TrustStatsComponent } from './components/trust-stats/trust-stats.component';
import { EducationalNewsComponent } from './components/educational-news/educational-news.component';

@Component({
  selector: 'app-home',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    HeroSectionComponent,
    HeroSearchComponent,
    SubjectsSectionComponent,
    HowItWorksComponent,
    FeaturedTeachersComponent,
    StudentRequestComponent,
    AdvertisementBannerComponent,
    FinalCtaComponent,
    BrandPartnersComponent,
    TrustStatsComponent,
    EducationalNewsComponent
  ],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  private teacherService = inject(TeacherService);
  private adService = inject(AdvertisementService);

  // Compute live teachers list directly from Laravel API TeacherService
  teachers = computed<Teacher[]>(() => {
    const apiTeachers = this.teacherService.teachersList();
    if (apiTeachers.length === 0) return [];

    return apiTeachers.map(t => ({
      id: Number(t.id.replace('tch_', '')) || 1,
      name: t.name,
      avatar: t.avatar,
      subject: Array.isArray(t.subjects) ? t.subjects.join(' • ') : String(t.subjects),
      experience: `${t.experienceYears || 5} سنوات`,
      rating: t.rating || 4.9,
      reviewsCount: t.totalReviews || 50,
      price: t.hourlyRate || 150,
      isAvailable: true,
      verified: t.isVerified ?? true
    }));
  });

  isLoadingTeachers = this.teacherService.isLoading;

  // Compute active ad dynamically from Laravel API AdvertisementService
  activeAd = computed<Advertisement | null>(() => {
    const ads = this.adService.getActiveAds();
    if (ads.length === 0) return null;
    const ad = ads[0];
    return {
      id: Number(ad.id.replace('ad_', '')) || 101,
      badge: ad.badgeText || '🔥 عرض لفترة محدودة',
      title: ad.title,
      description: ad.description,
      targetLink: ad.targetLink || '/teachers',
      buttonText: 'احجز الآن واستفد من الخصم',
      discountCode: 'LEARN20',
      status: 'active'
    };
  });
}



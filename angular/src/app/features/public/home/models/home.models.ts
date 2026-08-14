export interface Teacher {
  id: number;
  name: string;
  avatar: string;
  subject: string;
  experience: string;
  rating: number;
  reviewsCount: number;
  price: number;
  isAvailable: boolean;
  verified: boolean;
}

export interface Advertisement {
  id: number;
  title: string;
  description: string;
  imageUrl?: string;
  targetLink: string;
  discountCode?: string;
  badge?: string;
  buttonText?: string;
  startDate?: string;
  endDate?: string;
  status?: 'active' | 'inactive';
}

export interface SubjectCategory {
  id: string;
  name: string;
  icon: string;
  teachersCount: number;
  bgGradient: string;
}

export interface Testimonial {
  id: number;
  name: string;
  avatar: string;
  grade: string;
  rating: number;
  comment: string;
  teacherName: string;
  subject: string;
}

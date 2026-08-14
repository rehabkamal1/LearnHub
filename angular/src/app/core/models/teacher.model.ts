export interface TeacherProfile {
  id: string;
  userId: string;
  name: string;
  avatar: string;
  bio: string;
  subjects: string[];
  educationLevels: string[];
  experienceYears: number;
  education: string;
  certificates?: string[];
  location: string;
  rating: number;
  totalReviews: number;
  isVerified: boolean;
  
  // Session Configuration Setup
  sessionType: 'individual' | 'group' | 'both';
  maxGroupStudents?: number;
  hourlyRate: number;
  sessionDurationMinutes: number;
  availableDays: string[];
  availableTimeFrom: string;
  availableTimeTo: string;
}

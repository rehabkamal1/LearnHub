export type SessionType = 'individual' | 'group';
export type PostType = 'student_request' | 'teacher_post' | 'question';

export interface Subject {
  id: number | string;
  name: string;
  slug: string;
  icon: string;
  is_active?: boolean;
}

export interface StudentPost {
  id: string;
  rawId?: number;
  userId: string;
  authorName: string;
  authorAvatar?: string;
  authorRole?: 'student' | 'teacher' | 'parent' | 'admin';
  postType: PostType;
  title?: string;
  subjectId?: string;
  subjectName?: string;
  subjectIcon?: string;
  subject?: string;
  gradeLevel?: string;
  sessionType?: SessionType;
  budgetPerSession?: number;
  budget?: number;
  sessionDurationMinutes?: number;
  studentCount?: number;
  preferredDays?: string[];
  preferredTimeFrom?: string;
  preferredTimeTo?: string;
  additionalDetails?: string;
  description?: string;
  imageUrl?: string;
  likesCount: number;
  commentsCount: number;
  proposalsCount: number;
  isLiked?: boolean;
  isSaved?: boolean;
  status: 'active' | 'closed' | 'accepted' | 'hidden';
  createdAt: string;
  timestamp?: string;
}

export interface PostComment {
  id: string;
  postId: string;
  userId: string;
  authorName: string;
  authorAvatar: string;
  authorRole: string;
  comment: string;
  status?: string;
  createdAt: string;
}

export interface TeacherProposal {
  id: string;
  postId: string;
  postSubject?: string;
  studentName?: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar: string;
  teacherRating?: number;
  teacherTotalReviews?: number;
  proposedPrice?: number;
  price?: number;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}


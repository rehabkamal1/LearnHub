export interface Review {
  id: string;
  sessionId: string;
  studentId: string;
  studentName: string;
  studentAvatar?: string;
  teacherId: string;
  rating: number; // 1 to 5
  comment: string;
  createdAt: string;
}

export type UserRole = 'student' | 'teacher' | 'parent' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string;
  avatar?: string;
  createdAt: string;
}

export interface StudentProfile {
  userId: string;
  grade: string;
  guardianName: string;
  guardianPhone: string;
  address: string;
}

export interface ParentProfile {
  userId: string;
  children: {
    id: string;
    name: string;
    grade: string;
    avatar?: string;
  }[];
}

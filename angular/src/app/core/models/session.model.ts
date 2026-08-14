export type SessionStatus = 
  | 'pending'
  | 'awaiting_payment'
  | 'confirmed'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show'
  | 'disputed'
  | 'upcoming';

export type PaymentStatus = 
  | 'unpaid'
  | 'pending'
  | 'paid'
  | 'failed'
  | 'refunded'
  | 'partially_refunded';

export interface TutoringSession {
  id: string;
  rawId?: number;
  studentId: string;
  studentName: string;
  studentAvatar?: string;
  teacherId: string;
  teacherName: string;
  teacherAvatar?: string;
  subject: string;
  scheduledAt: string;
  formattedDate?: string;
  durationMinutes: number;
  price: number;
  status: SessionStatus;
  meetingUrl?: string;
  hasReviewed?: boolean;
  isPaid?: boolean;
  createdAt?: string;
}

export interface PaymentDetails {
  id: number;
  sessionId: string;
  grossAmount: number;
  platformFee: number;
  teacherAmount: number;
  paymentMethod: string;
  transactionId: string;
  status: PaymentStatus;
}

export interface TeacherWallet {
  pendingBalance: number;
  availableBalance: number;
  totalWithdrawn: number;
  totalEarnings: number;
  currency: string;
}

export interface ParentChildLink {
  id: number;
  childId: string;
  name: string;
  avatar: string;
  relationship?: string;
}

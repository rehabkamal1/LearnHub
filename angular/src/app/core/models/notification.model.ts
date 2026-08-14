export interface UserNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'proposal' | 'session' | 'system' | 'comment' | 'like' | 'matching_post';
  link?: string;
}


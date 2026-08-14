import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap, catchError } from 'rxjs';
import { ChatMessage, Conversation } from '../models/message.model';
import { environment } from '../../../environments/environment';
import { TeacherService } from './teacher.service';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private http = inject(HttpClient);
  private teacherService = inject(TeacherService);
  private authService = inject(AuthService);
  private apiUrl = `${environment.apiUrl}/messages`;

  conversations = signal<Conversation[]>([
    {
      partnerId: '1',
      partnerName: 'أ. دينا عمرو (معلم)',
      partnerAvatar: 'https://ui-avatars.com/api/?name=Dina+Amr&background=4c007e&color=fff',
      lastMessage: 'مرحباً! تفضل بكتابة استفسارك لمناقشة الجلسة والتفاصيل.',
      lastTime: 'الآن',
      unreadCount: 0
    },
    {
      partnerId: 'tch_1',
      partnerName: 'د. أحمد منصور',
      partnerAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
      lastMessage: 'مرحباً! قرأت عرضك على طلب درس الرياضيات ويمكننا البدء غداً.',
      lastTime: '10:30 ص',
      unreadCount: 1
    },
    {
      partnerId: 'std_2',
      partnerName: 'محمود سيد (طالب)',
      partnerAvatar: 'https://ui-avatars.com/api/?name=Mahmoud+Sayed&background=10b981&color=fff',
      lastMessage: 'شكراً يا دكتور، تم قبول العرض وحجز الحصة.',
      lastTime: 'أمس',
      unreadCount: 0
    }
  ]);

  messagesList = signal<Record<string, ChatMessage[]>>({
    '1': [
      {
        id: 'msg_init_1',
        senderId: '1',
        senderName: 'أ. دينا عمرو',
        receiverId: 'me',
        receiverName: 'أنا',
        content: 'أهلاً بك في منصة LearnHub! يمكنك مراسلتي للاتفاق على مواعيد ودفع الجلسات.',
        timestamp: 'الآن',
        isMine: false,
        status: 'read',
        isRead: true
      }
    ],
    'tch_1': [
      {
        id: 'msg_1',
        senderId: 'tch_1',
        senderName: 'د. أحمد منصور',
        receiverId: 'me',
        receiverName: 'أنا',
        content: 'أهلاً بك! لقد اطلعت على طلبك لمادة الرياضيات للصف الأول الثانوي.',
        timestamp: '10:28 ص',
        isMine: false,
        status: 'read',
        isRead: true
      },
      {
        id: 'msg_2',
        senderId: 'me',
        senderName: 'أنا',
        receiverId: 'tch_1',
        receiverName: 'د. أحمد منصور',
        content: 'أهلاً دكتور أحمد، هل الموعد مناسب لك يوم السبت الساعة 6 مساءً؟',
        timestamp: '10:29 ص',
        isMine: true,
        status: 'read',
        isRead: true
      }
    ]
  });

  // Dynamic Typing State Map (partnerId -> isTyping)
  typingMap = signal<Record<string, boolean>>({});

  setPartnerTyping(partnerId: string, isTyping: boolean) {
    this.typingMap.update(map => ({ ...map, [partnerId]: isTyping }));
  }

  markMessagesAsRead(partnerId: string) {
    this.messagesList.update(dict => {
      const list = dict[partnerId] || [];
      const updated = list.map(m => ({ ...m, status: 'read' as const, isRead: true }));
      return { ...dict, [partnerId]: updated };
    });
  }

  simulatePartnerTyping(partnerId: string, delayStartMs = 1200, durationMs = 3500) {
    setTimeout(() => {
      this.setPartnerTyping(partnerId, true);
      setTimeout(() => {
        this.setPartnerTyping(partnerId, false);
      }, durationMs);
    }, delayStartMs);
  }

  ensureConversation(partnerId: string, partnerName?: string, partnerAvatar?: string): Conversation {
    const list = this.conversations();
    let found = list.find(c => c.partnerId === partnerId || String(c.partnerId) === String(partnerId));

    if (!found) {
      const teachers = this.teacherService.getTeachers();
      const teacher = teachers.find(t => t.id === partnerId || String(t.id) === String(partnerId));

      const name = partnerName || (teacher ? teacher.name : 'معلم منصة LearnHub');
      const avatar = partnerAvatar || (teacher ? teacher.avatar : `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=4c007e&color=fff`);

      found = {
        partnerId: String(partnerId),
        partnerName: name,
        partnerAvatar: avatar,
        lastMessage: 'أهلاً بك! تفضل بكتابة استفسارك لبدء المحادثة.',
        lastTime: 'الآن',
        unreadCount: 0
      };

      this.conversations.update(curr => [found!, ...curr]);
    }

    this.fetchMessages(partnerId).subscribe();
    return found;
  }

  fetchMessages(partnerId: string): Observable<ChatMessage[]> {
    const currentUserId = this.authService.currentUser()?.id;
    return this.http.get<any>(`${this.apiUrl}?partnerId=${partnerId}&userId=${currentUserId}`).pipe(
      tap(res => {
        if (Array.isArray(res)) {
          if (res.length > 0) {
            const mapped = res.map((m: any) => ({
              ...m,
              isMine: String(m.senderId) === String(currentUserId) || m.isMine === true,
              status: m.status || (m.isRead ? 'read' : 'sent'),
              isRead: m.isRead || m.status === 'read'
            }));
            this.messagesList.update(dict => ({ ...dict, [partnerId]: mapped }));
          } else {
            this.messagesList.update(dict => ({ ...dict, [partnerId]: [] }));
          }
        }
      }),
      catchError(() => of(this.messagesList()[partnerId] || []))
    );
  }

  sendMessage(partnerId: string, partnerName: string, content: string): Observable<ChatMessage> {
    const currentUserId = this.authService.currentUser()?.id || '1';
    const currentUserName = this.authService.currentUser()?.name || 'أنا';

    const newMsg: ChatMessage = {
      id: 'msg_' + Date.now(),
      senderId: String(currentUserId),
      senderName: currentUserName,
      receiverId: partnerId,
      receiverName: partnerName,
      content,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      isMine: true,
      status: 'sent',
      isRead: false
    };

    // Update local state immediately for instant feedback
    this.messagesList.update(dict => {
      const existing = dict[partnerId] || [];
      return { ...dict, [partnerId]: [...existing, newMsg] };
    });

    // Update conversation last message
    this.conversations.update(list => list.map(c => {
      if (c.partnerId === partnerId || String(c.partnerId) === String(partnerId)) {
        return { ...c, lastMessage: content, lastTime: 'الآن', unreadCount: 0 };
      }
      return c;
    }));

    return this.http.post<ChatMessage>(this.apiUrl, { partnerId, content, senderId: currentUserId }).pipe(
      catchError(() => of(newMsg))
    );
  }
}

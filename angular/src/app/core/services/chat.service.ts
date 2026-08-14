import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap, map, catchError } from 'rxjs';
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

  conversations = signal<Conversation[]>([]);
  messagesList = signal<Record<string, ChatMessage[]>>({});

  // Dynamic Typing State Map (partnerId -> isTyping)
  typingMap = signal<Record<string, boolean>>({});

  fetchConversations(): Observable<Conversation[]> {
    const currentUser = this.authService.currentUser();
    if (!currentUser?.id) {
      this.conversations.set([]);
      return of([]);
    }

    return this.http.get<Conversation[]>(`${environment.apiUrl}/conversations`, {
      params: { userId: currentUser.id }
    }).pipe(
      tap(list => {
        if (Array.isArray(list)) {
          this.conversations.set(list);
        } else {
          this.conversations.set([]);
        }
      }),
      catchError(() => {
        this.conversations.set([]);
        return of([]);
      })
    );
  }

  setPartnerTyping(partnerId: string, isTyping: boolean) {
    this.typingMap.update(map => ({ ...map, [partnerId]: isTyping }));
  }

  sendTypingStatus(partnerId: string, isTyping: boolean) {
    const currentUserId = this.authService.currentUser()?.id;
    if (!currentUserId || !partnerId) return;
    this.http.post(`${environment.apiUrl}/messages/typing`, {
      userId: currentUserId,
      partnerId,
      isTyping
    }).subscribe({ error: () => {} });
  }

  checkTypingStatus(partnerId: string): Observable<boolean> {
    const currentUserId = this.authService.currentUser()?.id;
    if (!currentUserId || !partnerId) return of(false);

    return this.http.get<{ isTyping: boolean }>(`${environment.apiUrl}/messages/typing`, {
      params: { userId: currentUserId, partnerId }
    }).pipe(
      map(res => {
        const isTyping = !!res?.isTyping;
        this.setPartnerTyping(partnerId, isTyping);
        return isTyping;
      }),
      catchError(() => of(false))
    );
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

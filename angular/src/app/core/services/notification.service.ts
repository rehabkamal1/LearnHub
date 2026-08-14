import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { UserNotification } from '../models/notification.model';
import { AuthService } from './auth.service';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  private apiUrl = environment.apiUrl || 'http://localhost:8000/api';

  notificationsList = signal<UserNotification[]>([]);
  unreadCount = computed(() => this.notificationsList().filter(n => !n.read).length);

  constructor() {
    this.fetchNotifications();
    // Smart poll notifications every 15 seconds only when document is active to optimize performance
    setInterval(() => {
      if (document.visibilityState === 'visible') {
        this.fetchNotifications();
      }
    }, 15000);
  }

  fetchNotifications(userId?: string): void {
    const activeUserId = userId || this.authService.currentUser()?.id;
    const url = activeUserId
      ? `${this.apiUrl}/notifications?user_id=${activeUserId}`
      : `${this.apiUrl}/notifications`;

    this.http.get<UserNotification[]>(url)
      .pipe(
        catchError(() => of([]))
      )
      .subscribe(data => {
        if (Array.isArray(data)) {
          this.notificationsList.set(data);
        }
      });
  }


  getNotifications(): Observable<UserNotification[]> {
    return of(this.notificationsList());
  }

  markAsRead(id: string) {
    this.notificationsList.update(list => list.map(n => n.id === id ? { ...n, read: true } : n));
    this.http.post(`${this.apiUrl}/notifications/read`, { id }).pipe(catchError(() => of(null))).subscribe();
  }

  markAllAsRead() {
    this.notificationsList.update(list => list.map(n => ({ ...n, read: true })));
    this.http.post(`${this.apiUrl}/notifications/read`, { all: true }).pipe(catchError(() => of(null))).subscribe();
  }

  addNotification(notif: Omit<UserNotification, 'id' | 'read' | 'time'>) {
    const newNotif: UserNotification = {
      ...notif,
      id: 'notif_' + Date.now(),
      read: false,
      time: 'الآن'
    };
    this.notificationsList.update(list => [newNotif, ...list]);
  }
}

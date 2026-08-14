import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';
import { TutoringSession } from '../models/session.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SessionService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/sessions`;

  private sessionsList = signal<TutoringSession[]>([]);

  constructor() {
    this.fetchSessions().subscribe();
    // Smart poll sessions every 45 seconds only when document is active to optimize performance
    setInterval(() => {
      if (document.visibilityState === 'visible') {
        this.fetchSessions().subscribe();
      }
    }, 45000);
  }

  fetchSessions(): Observable<TutoringSession[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      tap(res => {
        const rawList = Array.isArray(res) ? res : (res?.data && Array.isArray(res.data) ? res.data : []);
        this.sessionsList.set(rawList);
      }),
      catchError(err => {
        console.error('Error fetching sessions from Laravel API:', err);
        return of([]);
      })
    );
  }

  getSessions(): TutoringSession[] {
    const list = this.sessionsList();
    return Array.isArray(list) ? list : [];
  }

  getStudentSessions(studentId: string) {
    return this.getSessions().filter(s => s.studentId === studentId);
  }

  getTeacherSessions(teacherId: string) {
    return this.getSessions().filter(s => s.teacherId === teacherId);
  }

  bookSession(session: Omit<TutoringSession, 'id' | 'status'>): Observable<any> {
    return this.http.post<any>(this.apiUrl, session).pipe(
      tap(() => this.fetchSessions().subscribe())
    );
  }

  markAsReviewed(sessionId: string) {
    this.sessionsList.update(list => Array.isArray(list) ? list.map(s => s.id === sessionId ? { ...s, hasReviewed: true } : s) : []);
  }
}


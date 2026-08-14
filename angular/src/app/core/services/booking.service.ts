import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TutoringSession, TeacherWallet, ParentChildLink } from '../models/session.model';

@Injectable({
  providedIn: 'root'
})
export class BookingService {
  private http = inject(HttpClient);

  sessions = signal<TutoringSession[]>([]);
  wallet = signal<TeacherWallet | null>(null);
  children = signal<ParentChildLink[]>([]);
  loading = signal<boolean>(false);

  checkAvailability(teacherId: string, scheduledAt: string, durationMinutes: number = 60): Observable<{ available: boolean; message: string }> {
    return this.http.post<{ available: boolean; message: string }>(`${environment.apiUrl}/bookings/check-availability`, {
      teacher_id: teacherId,
      scheduled_at: scheduledAt,
      duration_minutes: durationMinutes
    });
  }

  fetchSessions(role?: string, userId?: string): Observable<{ data: TutoringSession[] }> {
    this.loading.set(true);
    let params: any = {};
    if (role && userId) {
      params = { role, user_id: userId };
    }

    return this.http.get<{ data: TutoringSession[] }>(`${environment.apiUrl}/bookings`, { params }).pipe(
      tap(res => {
        this.sessions.set(res.data || []);
        this.loading.set(false);
      }),
      catchError(() => {
        this.loading.set(false);
        return of({ data: [] });
      })
    );
  }

  createBooking(booking: {
    teacher_id: string;
    student_id: string;
    subject_id?: number;
    subject_name?: string;
    scheduled_at: string;
    duration_minutes?: number;
    price: number;
  }): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/bookings`, booking);
  }

  acceptProposal(payload: {
    post_id: string;
    teacher_id: string;
    student_id: string;
    price: number;
    scheduled_at?: string;
  }): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/bookings/accept-proposal`, payload);
  }

  processPayment(sessionId: string, userId: string, paymentMethod: string = 'card'): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/payments/checkout`, {
      session_id: sessionId,
      user_id: userId,
      payment_method: paymentMethod
    }).pipe(
      tap(() => {
        // Refresh sessions list
        this.fetchSessions().subscribe();
      })
    );
  }

  cancelBooking(sessionId: string, reason?: string): Observable<any> {
    const cleanId = sessionId.replace('ses_', '');
    return this.http.post<any>(`${environment.apiUrl}/bookings/${cleanId}/cancel`, { reason }).pipe(
      tap(() => this.fetchSessions().subscribe())
    );
  }

  completeSession(sessionId: string): Observable<any> {
    const cleanId = sessionId.replace('ses_', '');
    return this.http.post<any>(`${environment.apiUrl}/bookings/${cleanId}/complete`, {}).pipe(
      tap(() => this.fetchSessions().subscribe())
    );
  }

  fetchTeacherWallet(teacherId: string): Observable<TeacherWallet> {
    return this.http.get<TeacherWallet>(`${environment.apiUrl}/earnings/wallet`, {
      params: { teacher_id: teacherId }
    }).pipe(
      tap(res => this.wallet.set(res))
    );
  }

  fetchParentChildren(parentId: string): Observable<{ data: ParentChildLink[] }> {
    return this.http.get<{ data: ParentChildLink[] }>(`${environment.apiUrl}/parent/children`, {
      params: { parent_id: parentId }
    }).pipe(
      tap(res => this.children.set(res.data || []))
    );
  }

  addChild(parentId: string, childEmail: string, relationship: string = 'father'): Observable<any> {
    return this.http.post<any>(`${environment.apiUrl}/parent/children`, {
      parent_id: parentId,
      child_email: childEmail,
      relationship
    });
  }
}

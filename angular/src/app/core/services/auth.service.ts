import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { User, UserRole } from '../models/user.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/auth`;

  // Signal for current user (loads stored user from localStorage or starts null for guests)
  currentUser = signal<User | null>(this.getInitialUser());

  private getInitialUser(): User | null {
    const stored = localStorage.getItem('learnhub_user');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.name && parsed.role) {
          return parsed;
        }
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  // Real Laravel Login API
  login(credentials: { email: string; password: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(res => {
        if (res.success && res.user) {
          this.currentUser.set(res.user);
          localStorage.setItem('learnhub_user', JSON.stringify(res.user));
        }
      })
    );
  }

  // Real Laravel Register API
  register(userData: { name: string; email: string; password: string; role: UserRole; phone?: string; gradeLevel?: string; subject?: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/register`, userData).pipe(
      tap(res => {
        if (res.success && res.user) {
          this.currentUser.set(res.user);
          localStorage.setItem('learnhub_user', JSON.stringify(res.user));
        }
      })
    );
  }

  logout() {
    this.currentUser.set(null);
    localStorage.removeItem('learnhub_user');
    window.location.href = '/auth/login';
  }
}


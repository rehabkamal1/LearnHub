import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of, map } from 'rxjs';
import { TeacherProfile } from '../models/teacher.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class TeacherService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/teachers`;

  teachersList = signal<TeacherProfile[]>([]);
  isLoading = signal<boolean>(false);

  constructor() {
    this.fetchTeachers().subscribe();
  }

  fetchTeachers(): Observable<TeacherProfile[]> {
    this.isLoading.set(true);
    return this.http.get<any>(this.apiUrl).pipe(
      tap(res => {
        const rawList = Array.isArray(res) ? res : (res?.data && Array.isArray(res.data) ? res.data : []);
        const mapped = rawList.map((t: any) => ({
          ...t,
          experienceYears: t.experienceYears || 10,
          subjects: Array.isArray(t.subjects) ? t.subjects : [t.subjects || 'عام']
        })) as TeacherProfile[];
        this.teachersList.set(mapped);
        this.isLoading.set(false);
      }),
      catchError(err => {
        console.error('Error fetching teachers from Laravel API:', err);
        this.isLoading.set(false);
        return of([]);
      })
    );
  }

  getTeachers(): TeacherProfile[] {
    const list = this.teachersList();
    return Array.isArray(list) ? list : [];
  }

  getTeacherById(id: string, forceRefresh: boolean = true): Observable<TeacherProfile | undefined> {
    const cleanTargetId = String(id).replace('usr_teacher_', '').replace('t_', '');
    const matchFn = (t: TeacherProfile) => {
      if (t.id === id || String(t.id) === String(id)) return true;
      if (t.userId && (t.userId === id || String(t.userId) === String(id))) return true;
      const cleanTId = String(t.id).replace('usr_teacher_', '').replace('t_', '');
      const cleanTUserId = t.userId ? String(t.userId).replace('usr_teacher_', '').replace('t_', '') : '';
      return cleanTId === cleanTargetId || cleanTUserId === cleanTargetId;
    };

    if (forceRefresh || this.teachersList().length === 0) {
      return this.fetchTeachers().pipe(
        map(list => list.find(matchFn))
      );
    }
    return of(this.teachersList().find(matchFn));
  }

  getTeacherByUserId(userId: string, forceRefresh: boolean = true): Observable<TeacherProfile | undefined> {
    if (forceRefresh || this.teachersList().length === 0) {
      return this.fetchTeachers().pipe(
        map(list => list.find(t => t.userId === userId || String(t.userId) === String(userId)))
      );
    }
    return of(this.teachersList().find(t => t.userId === userId || String(t.userId) === String(userId)));
  }

  updateProfile(profile: TeacherProfile): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${profile.id}`, profile).pipe(
      tap(() => this.fetchTeachers().subscribe())
    );
  }

  toggleVerification(id: string) {
    this.teachersList.update(list => list.map(t => {
      if (t.id === id) {
        return { ...t, isVerified: !t.isVerified };
      }
      return t;
    }));
  }
}


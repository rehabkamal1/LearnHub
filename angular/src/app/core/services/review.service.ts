import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';
import { Review } from '../models/review.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ReviewService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/reviews`;

  private reviewsList = signal<Review[]>([]);

  constructor() {
    this.fetchReviews().subscribe();
  }

  fetchReviews(teacherId?: string): Observable<Review[]> {
    const params: any = {};
    if (teacherId) params.teacherId = teacherId;
    return this.http.get<any>(this.apiUrl, { params }).pipe(
      tap(res => {
        const rawList = Array.isArray(res) ? res : (res?.data && Array.isArray(res.data) ? res.data : []);
        this.reviewsList.set(rawList);
      }),
      catchError(err => {
        console.error('Error fetching reviews from Laravel API:', err);
        return of([]);
      })
    );
  }

  getTeacherReviews(teacherId: string): Review[] {
    const list = this.reviewsList();
    return (Array.isArray(list) ? list : []).filter(
      r => r.teacherId === teacherId || String(r.teacherId) === String(teacherId)
    );
  }

  addReview(review: Omit<Review, 'id' | 'createdAt'>): Observable<any> {
    return this.http.post<any>(this.apiUrl, review).pipe(
      tap(() => this.fetchReviews().subscribe())
    );
  }
}

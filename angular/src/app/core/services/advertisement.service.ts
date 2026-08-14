import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap, catchError, of } from 'rxjs';
import { Advertisement } from '../models/advertisement.model';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AdvertisementService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/ads`;

  private adsList = signal<Advertisement[]>([]);

  constructor() {
    this.fetchAds().subscribe();
  }

  fetchAds(): Observable<Advertisement[]> {
    return this.http.get<any>(this.apiUrl).pipe(
      tap(res => {
        const rawList = Array.isArray(res) ? res : (res?.data && Array.isArray(res.data) ? res.data : []);
        this.adsList.set(rawList);
      }),
      catchError(err => {
        console.error('Error fetching ads from Laravel API:', err);
        return of([]);
      })
    );
  }

  getActiveAds() {
    const list = this.adsList();
    return (Array.isArray(list) ? list : []).filter(ad => ad?.isActive);
  }

  getAllAds() {
    const list = this.adsList();
    return Array.isArray(list) ? list : [];
  }


  addAd(ad: Omit<Advertisement, 'id'>) {
    const newAd: Advertisement = {
      ...ad,
      id: 'ad_' + Date.now()
    };
    this.adsList.update(list => [newAd, ...list]);
  }

  toggleAd(id: string) {
    this.adsList.update(list => list.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a));
  }
}


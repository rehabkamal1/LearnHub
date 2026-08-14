import { Injectable, signal, inject } from '@angular/core';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class FavoriteService {
  private authService = inject(AuthService);
  
  favoriteIds = signal<string[]>([]);

  constructor() {
    this.reloadFavorites();
  }

  private getStorageKey(): string {
    const user = this.authService.currentUser();
    return user?.id ? `learnhub_favorites_user_${user.id}` : 'learnhub_favorites_guest';
  }

  reloadFavorites(): string[] {
    try {
      const key = this.getStorageKey();
      const saved = localStorage.getItem(key);
      const list = saved ? JSON.parse(saved) : [];
      this.favoriteIds.set(list);
      return list;
    } catch {
      this.favoriteIds.set([]);
      return [];
    }
  }

  isFavorite(id: string | number): boolean {
    const strId = String(id);
    return this.favoriteIds().includes(strId);
  }

  toggleFavorite(id: string | number) {
    const strId = String(id);
    const current = this.favoriteIds();
    let updated: string[];
    
    if (current.includes(strId)) {
      updated = current.filter(item => item !== strId);
    } else {
      updated = [...current, strId];
    }
    
    this.favoriteIds.set(updated);
    const key = this.getStorageKey();
    localStorage.setItem(key, JSON.stringify(updated));
  }
}
